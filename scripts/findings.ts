/** What the browser tests found, one line each: node scripts/findings.ts report.json */
import { readFileSync } from "node:fs";

type Suite = {
    suites?: Suite[];
    specs?: { title: string; tests: { results: { errors: { message: string }[] }[] }[] }[];
};

const count = new Map<string, string[]>();
const visit = ({ suites = [], specs = [] }: Suite) => {
    suites.forEach(visit);
    for (const { title, tests } of specs)
        for (const { errors } of tests.flatMap(({ results }) => results.slice(-1)))
            for (const { message } of errors) {
                // oxlint-disable-next-line no-control-regex
                const lines = message.replace(/\u001B\[\d+m/g, "").split("\n");
                const found = lines.filter(line => /^\+ {3}"/.test(line)).map(line => line.slice(4));
                for (const line of found.length > 0 ? found : [lines.slice(0, 4).join(" ")])
                    count.set(line, [...(count.get(line) ?? []), title]);
            }
};
const report: Suite & { errors: { message: string }[]; stats: Record<string, number> } = JSON.parse(
    readFileSync(process.argv[2] ?? "artifacts/report.json", "utf8")
);
visit(report);
for (const [line, titles] of [...count].toSorted(([, one], [, other]) => other.length - one.length))
    process.stdout.write(`${titles.length}x ${line}  [${titles.slice(0, 3).join("; ")}]\n`);

// Nothing found is good news only if something was looked at.
const { expected = 0, unexpected = 0, flaky = 0 } = report.stats;
for (const { message } of report.errors) process.stdout.write(`${message.split("\n")[0]}\n`);
process.stdout.write(`${expected} passed, ${unexpected} failed, ${flaky} flaky\n`);
if (expected === 0 || unexpected > 0 || report.errors.length > 0) process.exitCode = 1;
