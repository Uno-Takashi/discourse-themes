# frozen_string_literal: true
# Brings the built themes of /themes into Discourse, or only those named as arguments. Prints their ids as JSON.

names = ARGV.empty? ? Dir.children("/themes").select { |entry| File.directory?("/themes/#{entry}") }.sort : ARGV
ids = names.to_h do |name|
  directory = "/themes/#{name}"
  title = JSON.parse(File.read("#{directory}/about.json"))["name"]
  theme = RemoteTheme.import_theme_from_directory(directory, theme_id: Theme.find_by(name: title)&.id)
  theme.update!(user_selectable: true)
  Theme.find(theme.id).theme_fields.each { |field| field.invalidate_baked!; field.ensure_baked! }
  errors = theme.theme_fields.reload.filter_map { |field| "#{name}/#{field.name}: #{field.error}" if field.error }
  abort errors.join("\n") if errors.any?
  [name, theme.id]
end
# The server is another process, and remembers the stylesheets and their addresses.
StylesheetCache.delete_all
FileUtils.rm_f(Dir["#{Stylesheet::Manager.cache_fullpath}/{color_definitions,common_theme}_*"])
# Not clear_theme_cache!: that one finds only what this process has asked for itself.
Stylesheet::Manager.cache.clear
Theme.expire_site_cache!
# Discourse tells no other process that a new theme has settings of the site, and its pages then have no search.
SiteSetting.notify_changed!
# Many pages at once would otherwise ask for a file that is being written, and the web server would keep the empty answer.
Theme.where(id: ids.values).each do |theme|
  manager = Stylesheet::Manager.new(theme_id: theme.id)
  manager.stylesheet_details(:common_theme, "all")
  [theme.color_scheme_id, theme.dark_color_scheme_id].each { |id| manager.color_scheme_stylesheet_details(id) }
end
sleep 1
# All that are there, not only those of this call.
known = Dir.children("/themes").sort.filter_map do |name|
  about = "/themes/#{name}/about.json"
  theme = File.exist?(about) && Theme.find_by(name: JSON.parse(File.read(about))["name"])
  [name, theme.id] if theme
end
puts JSON.generate(known.to_h)
