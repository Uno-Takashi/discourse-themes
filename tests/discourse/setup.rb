# frozen_string_literal: true
# Test data: people, categories, tags, topics. Runs once; a second run changes nothing.

# The tests sign in from one address, again and again.
SiteSetting.max_logins_per_ip_per_hour = 1000
SiteSetting.max_logins_per_ip_per_minute = 1000
SiteSetting.rate_limit_search_user = 1000
SiteSetting.title = "Test forum"
# Discourse sets it on an admin's first visit, and two visits at once end in an error.
SiteSetting.bypass_wizard_check = true
SiteSetting.disable_emails = "no" # There is no mail server; only the notice on every page goes.
SiteSetting.external_system_avatars_enabled = false
SiteSetting.tagging_enabled = true
SiteSetting.styleguide_enabled = true
SiteSetting.chat_enabled = false
SiteSetting.min_post_length = 5
SiteSetting.min_first_post_length = 5
SiteSetting.title_min_entropy = 0
SiteSetting.body_min_entropy = 0

def person(name, admin: false)
  user = User.find_by(username: name) ||
    User.create!(username: name, name: name.capitalize, email: "#{name}@example.com",
                 password: "a long test password", active: true, approved: true, trust_level: TrustLevel[2])
  user.activate
  user.grant_admin! if admin && !user.admin?
  user
end

admin = person("admin", admin: true)
people = %w[alice bob carol dave].map { |name| person(name) }
# One reader of a language that is written from right to left.
SiteSetting.allow_user_locale = true if SiteSetting.respond_to?(:allow_user_locale=)
SiteSetting.allowed_user_locales = "en|ar" if SiteSetting.respond_to?(:allowed_user_locales=)
User.find_by(username: "carol").update!(locale: "ar")
UserOption.update_all(mailing_list_mode: false)

UserOption.update_all(skip_new_user_tips: true)

categories = {
  "Announcements" => "0E76BD", "Support" => "ED207B", "Ideas" => "12A89D", "Show and tell" => "F7941D"
}.to_h do |name, color|
  [name, Category.find_by(name:) || Category.create!(name:, color:, user: admin, description: "About #{name.downcase}.")]
end

rich = <<~MD
  Here is **bold**, *italic*, `inline code` and a [link](https://example.com/page).

  ## A heading

  > A quotation that goes on for a little while, so that it has more than a few words in it.

  ```ruby
  def greet(name)
    puts "Hello, #{"\#{name}"}!" # a comment
  end
  ```

  | Library | Version | Size |
  | ------- | ------- | ---- |
  | First   | 1.0     | 12   |
  | Second  | 2.3     | 48   |

  - one
  - two
    - nested

  1. first
  2. second

  [details="More"]
  Hidden text.
  [/details]

  @alice, press <kbd>Ctrl</kbd> + <kbd>K</kbd>. #support

  [poll type=regular results=always public=true chartType=bar]
  # Which one?
  * The first
  * The second
  [/poll]
MD

[
  ["Welcome to the test forum", "Announcements", rich, %w[news]],
  ["How do I change my password?", "Support", "I cannot find it in my preferences. Where is it?", %w[account question]],
  ["A dark scheme that follows the system", "Ideas", "It would be good to have this for everyone.", %w[design]],
  ["My weekend project: a weather station", "Show and tell", "It measures wind, rain and light.", %w[hardware photos]],
  ["Search does not find words with an accent", "Support", "Searching for café gives nothing.", %w[bug search]],
  ["A topic with a rather long title that has to break into more than one line on a phone", "Ideas", "Short text.", []],
  ["This one is closed", "Support", "And solved, too.", %w[question]]
].each_with_index do |(title, category, raw, tags), index|
  next if Topic.exists?(title:)
  author = [admin, *people][index % 5]
  post = PostCreator.create!(author, title:, raw:, category: categories[category].id, tags:, skip_validations: true,
                             guardian: Guardian.new(admin))
  people.reject { |user| user == author }.first(1 + index % 4).each do |user|
    PostCreator.create!(user, topic_id: post.topic_id, skip_validations: true,
                        raw: "[quote=\"#{author.username}, post:1, topic:#{post.topic_id}\"]\nA line of it.\n[/quote]\n\nAn answer from #{user.username}.")
    PostActionCreator.like(user, post)
  end
end
Topic.find_by(title: "This one is closed").update_status("closed", true, admin)
Topic.find_by(title: "Welcome to the test forum").update_pinned(true, true)
SiteSetting.default_navigation_menu_categories = categories.values.map(&:id).join("|")
SiteSetting.default_navigation_menu_tags = "bug|design|question"
people.first.tap do |alice|
  SidebarSectionLink.where(user: alice).destroy_all
  categories.each_value { |category| SidebarSectionLink.create!(user: alice, linkable: category) }
end

# Discourse makes the list of users from time to time; a new forum has none yet.
DirectoryItem.refresh!

puts "topics: #{Topic.listable_topics.count}"
