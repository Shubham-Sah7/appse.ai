import type { Metadata } from "next";
import { AlertCircle, CheckCircle2, Info, Plus, Search, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { ConnectorIcon } from "@/components/AppIcons";
import { Avatar } from "@/components/Avatar";
import { brandFonts } from "@/components/brand-fonts";
import { CopyPrompt } from "@/components/case-study/CopyPrompt";
import { DialogExample, RemovableTagExample, RowExamples } from "@/components/design-system/LiveExamples";
import { TagBadge } from "@/components/TagBadge";
import { INITIAL_TAGS, TAG_COLOR_LIST } from "@/data/seed";
import { COLOR_GROUPS, RADII, SHADOW, SPACING, TOKENS_CSS, TYPE_SCALE } from "@/lib/design-tokens";
import type { ConnectorKey, Tag } from "@/types/workflow";

export const metadata: Metadata = {
  title: "Design system: Workflow Tags · appse ai",
  description: "The colours, type, spacing and components used in the Workflow Tags prototype.",
};

const SECTIONS = [
  ["principles", "Principles"],
  ["colour", "Colour"],
  ["tag-colours", "Tag colours"],
  ["type", "Type"],
  ["space", "Spacing and shape"],
  ["tags", "Tags"],
  ["buttons", "Buttons"],
  ["inputs", "Inputs"],
  ["rows", "Workflow rows"],
  ["messages", "Messages"],
  ["dialogs", "Dialogs"],
  ["images", "App logos and photos"],
  ["accessibility", "Accessibility"],
  ["writing", "Writing"],
  ["tokens", "Tokens"],
  ["gaps", "Still to tidy up"],
] as const;

const APPS: ConnectorKey[] = ["shopify", "sap_b1", "salesforce", "netsuite", "workday", "teams", "stripe", "dynamics", "amazon", "slack", "webhook", "schedule"];
const PEOPLE = ["Ananya Rao", "Meera Nair", "Rohan Verma", "Vikram Shetty", "Elena Novak"];
const byName = (name: string) => INITIAL_TAGS.find((t) => t.name === name) as Tag;

const PRIMARY = "inline-flex h-8 items-center gap-1.5 rounded-md bg-[#4C5AFF] px-3 text-[12.5px] font-medium text-white";
const SECONDARY = "inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DCE2EC] bg-white px-3 text-[12.5px] font-medium text-[#1E293B]";
const DANGER = "inline-flex h-8 items-center gap-1.5 rounded-md bg-[#DC2626] px-3 text-[12.5px] font-medium text-white";
const FOCUS = "outline-2 outline-offset-2 outline-[#4C5AFF]";
const INPUT = "h-8 w-full rounded-md border bg-white pl-8 pr-3 text-[12.5px] text-[#0F172A] placeholder:text-[#94A3B8]";

const MESSAGES = [
  { icon: CheckCircle2, color: "#059669", box: "border-[#7ECA8F] bg-[#EAF7ED]", title: "Tag added", text: "“Finance” was added to 3 workflows.", action: "Undo" },
  { icon: AlertCircle, color: "#D97706", box: "border-[#FFDA6A] bg-[#FFFCF2]", title: "You can’t edit this workflow", text: "It is protected. Ask an Admin to change its tags." },
  { icon: Info, color: "#4C5AFF", box: "border-[#99CAFF] bg-[#F2F8FF]", title: "Demo data reset", text: "All workflows and tags are back to the start." },
];

function Section({ id, title, intro, children }: { id: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-[#E5E7EB] pt-10">
      <h2 className="cs-display text-[28px] font-semibold leading-tight text-[#111827]">{title}</h2>
      {intro && <p className="mt-3">{intro}</p>}
      <div className="mt-6 space-y-6">{children}</div>
    </section>
  );
}

/** Shows product UI in the product's own font. */
function Example({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 text-sm text-[#6B7280]">{label}</h3>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-lg border border-[#E5E7EB] p-5 font-sans">{children}</div>
    </div>
  );
}

function State({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-2">
      {children}
      <span className="text-xs text-[#6B7280]">{label}</span>
    </div>
  );
}

function Rules({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 marker:text-[#9CA3AF]">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

export default function DesignSystemPage() {
  return (
    <div className={`${brandFonts} case-study bg-white text-base leading-7 text-[#374151]`}>
      <div className="mx-auto max-w-[1160px] px-5 pb-24 md:px-8">
        <header className="max-w-[800px] pb-12 pt-14 md:pt-20">
          <h1 className="cs-display text-[36px] font-semibold leading-[1.12] text-[#111827] md:text-[52px]">Design system</h1>
          <p className="mt-5 text-lg leading-8">
            The colours, type and components behind Workflow Tags. It extends appse ai’s existing look and is
            not an official appse ai design system. Colours marked “appse ai” come from the product’s public
            stylesheet. Those marked “added” are mine.
          </p>
        </header>

        <div className="lg:grid lg:grid-cols-[minmax(0,860px)_180px] lg:justify-between lg:gap-10">
          <main className="min-w-0 space-y-14">
            <Section id="principles" title="Principles">
              <dl className="space-y-3">
                {[
                  ["Look like appse ai first", "Reuse a pattern the product already has before adding one."],
                  ["The workflow name comes first", "Tags support the name. They stay small, white and outlined so they never compete with it."],
                  ["Say what will happen", "Anything that affects several workflows shows how many, before it runs."],
                ].map(([t, d]) => (
                  <div key={t}><dt className="font-semibold text-[#111827]">{t}</dt><dd>{d}</dd></div>
                ))}
              </dl>
            </Section>

            <Section id="colour" title="Colour" intro="Blue means you can act on it. Everything else is neutral, so tags are the only other colour in the list.">
              {COLOR_GROUPS.map((group) => (
                <div key={group.title}>
                  <h3 className="font-semibold text-[#111827]">{group.title}</h3>
                  <ul className="mt-2 divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
                    {group.tokens.map((t) => (
                      <li key={t.name} className="grid grid-cols-[40px_1fr_auto] items-center gap-x-4 py-2.5 md:grid-cols-[40px_150px_80px_1fr_auto]">
                        <span className="h-9 w-10 rounded-md border border-[#E5E7EB]" style={{ backgroundColor: t.hex }} />
                        <span className="text-[15px] font-medium text-[#111827]">{t.name}</span>
                        <span className="font-mono text-[13px]">{t.hex}</span>
                        <span className="col-span-2 col-start-2 text-[15px] leading-6 md:col-span-1 md:col-start-auto">{t.use}</span>
                        <span className="hidden text-sm text-[#6B7280] md:block">{t.source === "appse" ? "appse ai" : "added"}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </Section>

            <Section id="tag-colours" title="Tag colours" intro="People pick one of eight colours. Only the outline and dot change. The text stays dark, so every colour is equally readable.">
              <Example label="All eight, on both tag shapes">
                {TAG_COLOR_LIST.map((c) => (
                  <State key={c.id} label={c.dot}>
                    <div className="flex gap-1.5">
                      <TagBadge tag={{ ...byName("Sales"), color: c.id, name: c.label, description: "" }} />
                      <TagBadge tag={{ ...byName("Order-to-Cash"), color: c.id, name: c.label, description: "" }} />
                    </div>
                  </State>
                ))}
              </Example>
            </Section>

            <Section id="type" title="Type" intro="The product uses Inter throughout. Weight does most of the work, because sizes are close together in a dense list.">
              <ul className="divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
                {TYPE_SCALE.map((t) => (
                  <li key={t.name} className="grid items-baseline gap-x-6 py-3 md:grid-cols-[1fr_130px_90px_190px]">
                    <span className="font-sans text-[#0F172A]" style={{ fontSize: t.size, fontWeight: t.weight }}>{t.sample}</span>
                    <span className="text-[15px] font-medium text-[#111827]">{t.name}</span>
                    <span className="font-mono text-[13px]">{t.size}px/{t.weight}</span>
                    <span className="text-[15px]">{t.use}</span>
                  </li>
                ))}
              </ul>
              <p>
                These pages use Funnel Display and Plus Jakarta Sans, the fonts in the assignment brief. They don’t
                appear in the product.
              </p>
            </Section>

            <Section id="space" title="Spacing and shape">
              <div className="grid gap-8 md:grid-cols-2">
                <div>
                  <h3 className="font-semibold text-[#111827]">Spacing</h3>
                  <ul className="mt-3 space-y-2.5">
                    {SPACING.map((s) => (
                      <li key={s.value} className="flex items-center gap-4 text-[15px]">
                        <span className="flex w-6 justify-start"><span className="h-4 bg-[#4C5AFF]" style={{ width: s.value }} /></span>
                        <span className="w-10 font-mono text-[13px]">{s.value}px</span>{s.use}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-[#111827]">Corners</h3>
                  <ul className="mt-3 space-y-3">
                    {RADII.map((r) => (
                      <li key={r.name} className="flex items-center gap-4 text-[15px]">
                        <span className="h-9 w-14 shrink-0 border border-[#94A3B8]" style={{ borderRadius: r.value }} />
                        <span><span className="font-mono text-[13px]">{r.value === 9999 ? "full" : `${r.value}px`}</span><br />{r.use}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-[#111827]">Shadow</h3>
                <p className="mt-1">Only things that float above the page have one: menus, dialogs, messages and the bulk bar. Rows and buttons use a border.</p>
                <div className="mt-4 w-52 rounded-lg border border-[#DCE2EC] bg-white p-1.5 font-sans text-[12.5px] text-[#334155]" style={{ boxShadow: SHADOW }}>
                  <p className="rounded-md bg-[#F8FAFC] px-2.5 py-1.5 leading-5">Edit tags</p>
                  <p className="px-2.5 py-1.5 leading-5">Duplicate workflow</p>
                </div>
              </div>
            </Section>

            <Section id="tags" title="Tags">
              <Example label="Two categories, two shapes">
                <State label="Department: 6px corners"><TagBadge tag={byName("Finance")} /></State>
                <State label="Process: fully rounded"><TagBadge tag={byName("Order-to-Cash")} /></State>
              </Example>
              <Example label="Variations">
                <State label="Removable"><RemovableTagExample /></State>
                <State label="Long name is cut at 165px"><TagBadge tag={{ ...byName("Employee Onboarding"), name: "Employee Onboarding and Setup" }} /></State>
                <State label="24px, for dialogs and the tag table"><TagBadge size="sm" tag={byName("HR")} /></State>
              </Example>
              <Rules items={[
                "Department tags always come before process tags.",
                "Show three on a row. The rest go behind “+N”.",
                "Never rely on colour alone. The shape and the name also carry the meaning.",
              ]} />
            </Section>

            <Section id="buttons" title="Buttons">
              <Example label="Primary: one main action per area">
                <State label="Default"><span className={PRIMARY}><Plus className="h-3.5 w-3.5" />Add Tags</span></State>
                <State label="Hover"><span className={`${PRIMARY} !bg-[#124ACC]`}><Plus className="h-3.5 w-3.5" />Add Tags</span></State>
                <State label="Focus"><span className={`${PRIMARY} ${FOCUS}`}><Plus className="h-3.5 w-3.5" />Add Tags</span></State>
                <State label="Disabled"><span className={`${PRIMARY} opacity-45`}><Plus className="h-3.5 w-3.5" />Add Tags</span></State>
              </Example>
              <Example label="Secondary: everything else">
                <State label="Default"><span className={SECONDARY}>View executions</span></State>
                <State label="Hover"><span className={`${SECONDARY} !border-[#CBD5E1] !bg-[#F8FAFC]`}>View executions</span></State>
                <State label="Focus"><span className={`${SECONDARY} ${FOCUS}`}>View executions</span></State>
              </Example>
              <Example label="Danger: only the final step of a delete">
                <State label="Default"><span className={DANGER}><Trash2 className="h-3.5 w-3.5" />Delete Tag</span></State>
                <State label="Hover"><span className={`${DANGER} !bg-[#B91C1C]`}><Trash2 className="h-3.5 w-3.5" />Delete Tag</span></State>
              </Example>
              <Rules items={["32px high in toolbars and rows, 36px in dialogs and page headers.", "Icons go before the label. A button with only an icon needs a text label for screen readers."]} />
            </Section>

            <Section id="inputs" title="Inputs">
              <Example label="Search field">
                {[["Default", "border-[#DCE2EC]", ""], ["Focus", "border-[#4C5AFF] ring-2 ring-[#4C5AFF]/15", ""], ["Filled", "border-[#DCE2EC]", "invoice"]].map(([label, cls, value]) => (
                  <div key={label} className="w-full sm:w-[220px]">
                    <div className="relative">
                      <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
                      <input readOnly tabIndex={-1} aria-label={`Search field, ${label.toLowerCase()} state`} defaultValue={value} placeholder="Search tags by name..." className={`${INPUT} ${cls}`} />
                    </div>
                    <span className="mt-2 block text-xs text-[#6B7280]">{label}</span>
                  </div>
                ))}
              </Example>
              <Rules items={["32px high in toolbars, 36px in dialogs and page headers.", "Fields inside a dialog have a visible label. A placeholder is only a hint."]} />
            </Section>

            <Section id="rows" title="Workflow rows" intro="These are live. Select a row, flip its switch, or click its tags. Nothing here changes the prototype, and the other buttons are switched off.">
              <div className="font-sans leading-normal"><RowExamples /></div>
              <Rules items={[
                "Order: checkbox, app logos, name and details, tags, owner, actions.",
                "An untagged row invites a tag with a dashed “Add tag”.",
                "A selected row changes its background and border as well as its checkbox.",
              ]} />
            </Section>

            <Section id="messages" title="Messages" intro="Messages appear at the top centre, as they do in appse ai.">
              <div className="space-y-2.5 font-sans">
                {MESSAGES.map(({ icon: Icon, color, box, title, text, action }) => (
                  <div key={title} className={`flex max-w-[440px] items-start gap-2.5 rounded border px-3.5 py-2.5 ${box}`}>
                    <Icon className="mt-0.5 h-4 w-4 shrink-0" style={{ color }} />
                    <div className="flex-1 leading-5">
                      <p className="text-[12.5px] font-semibold text-[#0F172A]">{title}</p>
                      <p className="text-[11.5px] text-[#475569]">{text}</p>
                    </div>
                    {action && <span className="text-[12px] font-semibold leading-5 text-[#4C5AFF]">{action}</span>}
                  </div>
                ))}
              </div>
              <Rules items={["Offer Undo after any bulk change.", "When something is blocked, say why and who can do it."]} />
            </Section>

            <Section id="dialogs" title="Dialogs" intro="For creating, merging and deleting. Small edits, such as adding a tag, stay in the list.">
              <Example label="Try it. Nothing will be deleted."><DialogExample /></Example>
              <Rules items={["The title names the exact thing: Delete “Finance” tag?", "List what is affected, then say what stays safe.", "Esc, Cancel and a click outside all close it without changing anything."]} />
            </Section>

            <Section id="images" title="App logos and photos">
              <Example label="App logos sit in a 32px bordered tile">
                <div className="flex flex-wrap gap-1.5">{APPS.map((a) => <ConnectorIcon key={a} connector={a} />)}</div>
              </Example>
              <Example label="Owner photos are 28px in rows, with an initial if there is no photo">
                <div className="flex gap-2">{[...PEOPLE, "New teammate"].map((p) => <Avatar key={p} name={p} />)}</div>
              </Example>
              <p>Interface icons come from Lucide, at 14px in controls and 16px on their own.</p>
            </Section>

            <Section id="accessibility" title="Accessibility" intro="Normal text needs a contrast of at least 4.5:1 (WCAG AA).">
              <ul className="divide-y divide-[#E5E7EB] border-y border-[#E5E7EB]">
                {[
                  ["Main text on white", "17.9", "Pass"],
                  ["Muted text on white", "4.8", "Pass"],
                  ["White on the primary button", "5.0", "Pass"],
                  ["White on the delete button", "4.8", "Pass"],
                  ["Muted text on the sidebar grey", "4.3", "Just misses"],
                  ["Hint text on white", "2.6", "Fails, so hints only"],
                ].map(([pair, ratio, result]) => (
                  <li key={pair} className="grid grid-cols-[1fr_60px_130px] gap-4 py-2.5 text-[15px] md:grid-cols-[1fr_80px_190px]">
                    <span className="text-[#111827]">{pair}</span><span className="tabular-nums">{ratio}:1</span><span>{result}</span>
                  </li>
                ))}
              </ul>
              <Rules items={["Keyboard focus shows a 2px blue outline on buttons and a blue border on inputs.", "The tag picker works with the arrow keys, Enter and Esc.", "Messages sit in a live region for screen readers."]} />
            </Section>

            <Section id="writing" title="Writing">
              <Rules items={[
                "Name the thing and the number: “Add tags to 3 workflows”, not “Apply changes”.",
                "Use the same word for an action everywhere. Remove takes a tag off a workflow. Delete removes the tag itself.",
                "Write tag names the way teams say them: Order-to-Cash, not ORDER_TO_CASH.",
                "Empty screens say what happened and offer the next step.",
              ]} />
            </Section>

            <Section id="tokens" title="Tokens" intro="Every value on this page as CSS variables, ready to paste into another project.">
              <CopyPrompt text={TOKENS_CSS} title="CSS variables" buttonLabel="Copy tokens" />
            </Section>

            <Section id="gaps" title="Still to tidy up">
              <Rules items={[
                "The prototype’s components still use colour values directly. They should switch to these tokens.",
                "The prototype has a few extra in-between text sizes. This page lists the seven to keep.",
                "Buttons repeat the same styles in several files and should become one shared component.",
                "Muted text on the sidebar should be one step darker to pass AA.",
                "Dark mode is not designed.",
              ]} />
            </Section>
          </main>

          <aside className="hidden lg:block">
            <nav aria-label="Design system sections" className="sticky top-20 border-t border-[#E5E7EB] pt-10">
              <ul className="space-y-2.5 text-sm leading-5">
                {SECTIONS.map(([id, label]) => (
                  <li key={id}><a href={`#${id}`} className="text-[#6B7280] hover:text-[#0100FF]">{label}</a></li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </div>
    </div>
  );
}
