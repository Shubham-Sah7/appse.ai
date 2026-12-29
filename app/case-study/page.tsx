import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { brandFonts } from "@/components/brand-fonts";
import { AI_PROMPT, STEP_PROMPTS } from "@/components/case-study/ai-prompt";
import { CopyPrompt } from "@/components/case-study/CopyPrompt";

export const metadata: Metadata = {
  title: "Case study: Workflow Tags · appse ai",
  description: "How Workflow Tags help appse ai users find workflows and group related ones together.",
};

const SECTIONS = [
  ["problem", "Problem"],
  ["discovery", "Discovery"],
  ["solution", "Solution"],
  ["assign", "Creating and assigning"],
  ["manage", "Managing tags"],
  ["find", "Finding and grouping"],
  ["edge-cases", "Edge cases"],
  ["trade-offs", "Trade-offs"],
  ["testing", "What to test first"],
  ["prompt", "AI prompts"],
  ["limits", "Limits"],
] as const;

const QUESTIONS = [
  ["PM", "Are tags shared by the whole workspace, and who may create them?", "Open creation is faster but causes clutter. This sets the permission model.", "Shared across the workspace. Editors create, only Admins merge or delete."],
  ["PM", "How many workflows does a typical large account have, and how many people edit them?", "A list of 30 needs good filters. A list of 500 also needs saved views and stricter naming.", "Dozens to low hundreds."],
  ["Users", "Think of the last workflow you struggled to find. What did you try first?", "Shows whether people think in names, teams, processes or apps, and so which filters come first.", "People remember the team or the process before the exact name."],
  ["Users", "When you open a process like Order-to-Cash, what do you need to do next?", "Finding the set is one job. Checking its health or run order is a different feature.", "Seeing the full set together is the first need."],
  ["Users", "Does one workflow ever belong to two teams or two processes?", "If yes, folders fail, because a workflow can only sit in one place.", "Yes, so a workflow can have several tags."],
  ["Support", "What do customers already do to work around this, such as prefixes in names?", "Existing habits show the words people use and could seed the first tags.", "Some teams use naming prefixes."],
  ["Support", "How often does someone edit or switch off the wrong workflow?", "Tells us if this is only slow, or if it causes real errors.", "It happens, mostly with copied approval flows."],
] as const;

const JOBS = [
  ["Department lead", "When I check my team’s automations, I want to see only the workflows my department owns, so I can act on the right one."],
  ["Process owner", "When something goes wrong in Order-to-Cash, I want to see every workflow in that process together, so I can find the cause without hunting by name."],
  ["Workspace admin", "When several teams add tags over time, I want to clean up duplicates safely, so the list stays useful and nothing stops running."],
] as const;

const EDGE_CASES = [
  ["Someone types “sales” when “Sales” exists", "Creation is blocked and the existing tag is offered."],
  ["Someone types “SLS” or “O2C”", "A warning suggests Sales or Order-to-Cash. It covers a short list of known abbreviations, not every possible one."],
  ["Duplicates already exist", "Manage Tags points them out and offers a merge."],
  ["A workflow has 8 or more tags", "The row shows three, then “+N”. Clicking it lists them all by category."],
  ["A tag in use is deleted", "The dialog names the affected workflows. They keep running and only lose the label."],
  ["A bulk selection includes a protected workflow", "Editors are told how many will be skipped before they apply."],
  ["A Viewer tries to change something", "They can search and filter, but editing is off and the reason is shown."],
  ["Nothing matches the filters", "The empty state says so and offers a reset."],
] as const;

const TRADE_OFFS = [
  ["Two fixed categories, not free-form tags", "Filters and grouping stay predictable.", "Teams that organise by region or client have no category for it yet."],
  ["Workflow type is a property, not a tag", "“Finance + Approval” works without anyone maintaining an Approval tag.", "It assumes appse ai can store or infer a type. That needs an engineering check."],
  ["Single edits save at once, bulk edits ask first", "One tag takes two clicks, while a change to 40 workflows gets a second look.", "Two slightly different behaviours to learn."],
  ["Three visible tags per row", "Rows stay easy to scan.", "Heavily tagged workflows need one more click."],
  ["A workflow appears in every group it belongs to", "Each group is complete.", "Group counts can add up to more than the total."],
] as const;

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-[#E5E7EB] pt-10">
      <h2 className="cs-display text-[28px] font-semibold leading-tight text-[#111827]">{title}</h2>
      <div className="mt-5 space-y-5">{children}</div>
    </section>
  );
}

function H3({ children }: { children: ReactNode }) {
  return <h3 className="cs-display pt-4 text-xl font-semibold text-[#111827]">{children}</h3>;
}

function Shot({ name, alt, caption, w, h }: { name: string; alt: string; caption: string; w: number; h: number }) {
  return (
    <figure className="py-2">
      <Image
        src={`/case-study/${name}.png`}
        alt={alt}
        width={w}
        height={h}
        sizes="(min-width: 1024px) 800px, 100vw"
        className="h-auto w-full rounded-lg border border-[#E5E7EB]"
      />
      <figcaption className="mt-2.5 text-sm text-[#6B7280]">{caption}</figcaption>
    </figure>
  );
}

function Notes({ items }: { items: [string, string][] }) {
  return (
    <dl className="space-y-3">
      {items.map(([term, text]) => (
        <div key={term}>
          <dt className="font-semibold text-[#111827]">{term}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

function Pattern({ title, rows, note }: { title: string; rows: [string, string][]; note: string }) {
  return (
    <div className="rounded-lg border border-[#E5E7EB] p-5">
      <h3 className="font-semibold text-[#111827]">{title}</h3>
      <ul className="mt-3 divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
        {rows.map(([name, tag]) => (
          <li key={name + tag} className="flex items-center justify-between gap-3 py-2 text-[15px]">
            <span className="text-[#111827]">{name}</span>
            <span className="text-sm text-[#6B7280]">{tag}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[15px]">{note}</p>
    </div>
  );
}

export default function CaseStudyPage() {
  return (
    <div className={`${brandFonts} case-study bg-white text-base leading-7 text-[#374151]`}>
      <div className="mx-auto max-w-[1120px] px-5 pb-24 md:px-8">
        <header className="max-w-[800px] pb-12 pt-14 md:pt-20">
          <Image src="/appse-wordmark.svg" alt="appse ai" width={112} height={26} unoptimized className="h-6 w-auto" />
          <h1 className="cs-display mt-8 text-[36px] font-semibold leading-[1.12] text-[#111827] md:text-[52px]">
            Finding the right workflow, and everything related to it
          </h1>
          <p className="mt-5 text-lg leading-8">
            Workflow Tags let appse ai users label workflows by department and by business process, then
            filter or group by either. This is my practical assignment for the Product Designer role.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/" className="inline-flex h-11 items-center rounded-md bg-[#0100FF] px-5 font-medium text-white hover:bg-[#0000CC]">
              Open the prototype
            </Link>
            <a href="#prompt" className="font-medium text-[#0100FF] underline underline-offset-4">Read the AI prompts</a>
          </div>
        </header>

        <div className="lg:grid lg:grid-cols-[minmax(0,800px)_200px] lg:justify-between lg:gap-12">
          <main className="min-w-0 space-y-14">
            <Section id="problem" title="Problem">
              <blockquote className="cs-display border-l-2 border-[#0100FF] pl-5 text-xl leading-8 text-[#111827]">
                “I can’t organize my workflows to find them quickly or group related ones together.”
              </blockquote>
              <p>
                The brief describes two situations behind this complaint. They need opposite things: the first
                needs similar workflows told apart, the second needs different workflows brought together.
              </p>
              <div className="grid gap-4 md:grid-cols-2">
                <Pattern
                  title="Same workflow, different departments"
                  rows={[["Approval Flow", "Sales"], ["Approval Flow", "HR"], ["Approval Flow", "Finance"]]}
                  note="They look alike, so it is easy to open or edit another team’s flow."
                />
                <Pattern
                  title="Different workflows, one process"
                  rows={[["Order Sync", "Order-to-Cash"], ["Invoice Sync", "Order-to-Cash"], ["Inventory Update", "Order-to-Cash"], ["Shipping Alert", "Order-to-Cash"]]}
                  note="Nothing in the list shows that they belong together."
                />
              </div>
              <H3>Problem statement</H3>
              <p>
                Teams with a growing number of workflows can’t tell which one belongs to their department, or
                which ones make up a process. The list only offers names and last-modified dates, so finding a
                workflow depends on remembering what someone called it. That costs time and raises the risk of
                changing the wrong automation.
              </p>
            </Section>

            <Section id="discovery" title="Discovery">
              <p>
                I have not interviewed appse ai users. These are the questions I would ask first, why each one
                matters, and the assumption I designed with until there is an answer.
              </p>
              <ol className="divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
                {QUESTIONS.map(([who, question, why, assumption]) => (
                  <li key={question} className="grid gap-x-6 gap-y-1 py-4 md:grid-cols-[72px_1fr]">
                    <span className="text-sm leading-7 text-[#6B7280]">{who}</span>
                    <div>
                      <p className="font-semibold text-[#111827]">{question}</p>
                      <p className="mt-1">{why}</p>
                      <p className="mt-1 text-[15px] text-[#6B7280]">Assumed for now: {assumption}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <H3>Jobs to be done</H3>
              <Notes items={JOBS.map(([who, job]) => [who, job])} />
            </Section>

            <Section id="solution" title="Solution">
              <p>
                Every workflow can have tags from two categories, <strong>Department</strong> and{" "}
                <strong>Process</strong>. Invoice Sync is tagged Finance and Order-to-Cash, so it shows up for
                the finance lead and for the process owner.
              </p>
              <Shot name="list" w={1440} h={860} alt="Workflows list with department and process tags on every row" caption="The existing Workflows list, with tags, filters, grouping and sorting added. Department tags are square, process tags are rounded." />
              <H3>Do tags alone solve both patterns?</H3>
              <p>
                Mostly, but plain flat tags would not. Sales, Order-to-Cash and Approval would end up mixed in
                one list, and nobody could group by department. Folders are worse, because a workflow can
                only live in one. I would push back on “just add tags” and ship tags in two categories. They
                still can’t show the order in which Order-to-Cash workflows run, which needs its own process view.
              </p>
            </Section>

            <Section id="assign" title="Creating and assigning tags">
              <Shot name="picker" w={1440} h={860} alt="Tag picker open on a workflow row" caption="Clicking a row’s tags opens the picker in place." />
              <Notes items={[
                ["Tag from the list", "People notice a missing tag while scanning, so that is where they can fix it. Changes save straight away."],
                ["Create without leaving", "If a search finds no tag, it can be created in the same picker. Duplicate checks run there too."],
              ]} />
              <Shot name="bulk" w={1440} h={860} alt="Bulk tagging three selected workflows" caption="Bulk tagging shows which tags are already on all or some of the selected workflows." />
              <Notes items={[
                ["Built for the first clean-up", "On day one every existing workflow is untagged. Bulk tagging and the Untagged filter make that job manageable."],
                ["Adding never replaces", "New tags are added to what is already there. The change is confirmed first and can be undone."],
              ]} />
            </Section>

            <Section id="manage" title="Managing tags">
              <Shot name="manage" w={1440} h={860} alt="Manage Tags tab with a duplicate warning and a table of tags" caption="Manage Tags is a tab beside the workflow list." />
              <Notes items={[
                ["Next to the workflows, not in Settings", "Tags are only useful with the list, and the workflow count on each tag links straight back to it."],
                ["Rename and recolour", "A change applies everywhere the tag is used."],
                ["Merge", "Workflows move to the tag you keep. A workflow that had both ends up with one."],
              ]} />
              <Shot name="delete" w={1440} h={860} alt="Delete confirmation listing affected workflows" caption="Deleting a tag lists the workflows that will lose it, and says they will not be deleted." />
            </Section>

            <Section id="find" title="Finding and grouping">
              <p>The brief asks for three searches. Each takes one or two filters.</p>
              <Notes items={[
                ["All Sales workflows", "Department: Sales. Three results in the sample data."],
                ["One Order-to-Cash process", "Process: Order-to-Cash. Order Sync, Invoice Sync, Inventory Update and Shipping Alert."],
                ["Finance + Approval", "Department: Finance and Workflow Type: Approval. Two results."],
              ]} />
              <Shot name="filter" w={1440} h={860} alt="List filtered to Finance and Approval" caption="Finance and Approval combined, with the active filters and result count shown." />
              <p>
                Two values in the same category widen the search: Sales or Finance. Values from different
                categories narrow it: Finance and Approval. People who need something stricter or looser can
                change the match setting.
              </p>
              <Shot name="group" w={1440} h={860} alt="Workflows grouped by process" caption="Grouping by process answers “what is part of Order-to-Cash?” without any filter." />
            </Section>

            <Section id="edge-cases" title="Edge cases">
              <dl className="divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
                {EDGE_CASES.map(([when, then]) => (
                  <div key={when} className="grid gap-x-8 gap-y-1 py-4 md:grid-cols-2">
                    <dt className="font-semibold text-[#111827]">{when}</dt>
                    <dd>{then}</dd>
                  </div>
                ))}
              </dl>
              <p>
                Appse ai’s public help pages describe Owner, Editor and Viewer roles. The prototype uses Admin,
                Editor and Viewer, and the exact rights for tags are my proposal. You can switch role from the
                account menu at the bottom of the sidebar.
              </p>
            </Section>

            <Section id="trade-offs" title="Trade-offs">
              <div className="divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
                {TRADE_OFFS.map(([decision, gain, cost]) => (
                  <div key={decision} className="py-5">
                    <h3 className="font-semibold text-[#111827]">{decision}</h3>
                    <div className="mt-1.5 grid gap-x-8 gap-y-2 md:grid-cols-2">
                      <p><span className="block text-sm text-[#6B7280]">What we gain</span>{gain}</p>
                      <p><span className="block text-sm text-[#6B7280]">What it costs</span>{cost}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            <Section id="testing" title="What to test with users first">
              <p>
                I would start with the riskiest assumption: that people naturally split their work into
                departments and processes.
              </p>
              <ol className="list-decimal space-y-3 pl-5 marker:text-[#6B7280]">
                <li><strong className="text-[#111827]">Do the two categories fit?</strong> Ask five or six users to sort their own workflows into groups and name them. If region or client keeps coming up, the categories need to change.</li>
                <li><strong className="text-[#111827]">Can they find things faster?</strong> Give the same find tasks with the current list and with tags. Compare time and wrong picks.</li>
                <li><strong className="text-[#111827]">Do they expect the filter results they get?</strong> Ask what Sales plus Finance will show before they click.</li>
                <li><strong className="text-[#111827]">Will anyone do the first clean-up?</strong> Watch an admin tag an untagged account. If they give up, suggested tags should come before anything else on the roadmap.</li>
              </ol>
              <p>
                After launch I would track the share of workflows with a tag, how often filters are used, and how
                many near-duplicate tags get created.
              </p>
            </Section>

            <Section id="prompt" title="AI prompts">
              <H3>The full build prompt</H3>
              <p>One prompt for the whole feature. Paste it into an AI builder with screenshots of the current product.</p>
              <CopyPrompt text={AI_PROMPT} title="Full build prompt" />
              <H3>The prompts behind this project</H3>
              <p>
                The work happened in steps, using Claude and Antigravity. These are the main prompts I gave
                Claude, shortened for reading.
              </p>
              <div className="space-y-4">
                {STEP_PROMPTS.map((step) => (
                  <CopyPrompt key={step.title} title={step.title} text={step.text} />
                ))}
              </div>
            </Section>

            <Section id="limits" title="Limits of this prototype">
              <ul className="list-disc space-y-2 pl-5 marker:text-[#9CA3AF]">
                <li>Tags can’t be edited inside the workflow editor yet, only from the list.</li>
                <li>Changes are saved in your browser. There is no server and no shared workspace.</li>
                <li>Roles are simulated to show the restrictions.</li>
                <li>Teammates, workflows and run counts are made up.</li>
                <li>The layout follows appse ai’s public help pages and product screenshots, not internal design files.</li>
              </ul>
              <p>
                <Link href="/" className="font-medium text-[#0100FF] underline underline-offset-4">Open the prototype</Link>
              </p>
            </Section>
          </main>

          <aside className="hidden lg:block">
            <nav aria-label="Case study sections" className="sticky top-20 border-t border-[#E5E7EB] pt-10">
              <ul className="space-y-2.5 text-sm leading-5">
                {SECTIONS.map(([id, label]) => (
                  <li key={id}>
                    <a href={`#${id}`} className="text-[#6B7280] hover:text-[#0100FF]">{label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </div>
    </div>
  );
}
