# Workflow Tags for appse ai

A Product Designer practical assignment by Shubham Sah. It adds tags to the appse ai Workflows list, so people can find workflows by department and see everything that belongs to one business process.

The app has four views, with a switcher at the top:

| View | Address | What it is |
|---|---|---|
| Prototype | `/` | The working feature: tagging, bulk actions, filters, grouping and tag management |
| Case study | `/case-study` | Problem, discovery, decisions, edge cases, trade-offs and the AI prompts |
| Design system | `/design-system` | Colours, type, spacing, live components and copyable tokens |
| Docs | `/docs` | The project documents, readable in the browser |

## Run it

You need Node.js 20.9 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Things to try

1. Filter **Department** by Sales.
2. Filter **Process** by Order-to-Cash, or group the list by Process.
3. Combine **Department: Finance** with **Workflow Type: Approval**.
4. Select a few workflows and add a tag to all of them.
5. Open **Manage Tags** and merge `O2C` into `Order-to-Cash`.
6. Open the account menu at the bottom of the sidebar to switch between Admin, Editor and Viewer, or to reset the demo data.

## Good to know

- Changes are saved in your browser only. There is no server.
- Teammates, workflows and run counts are fictional. Teammate portraits are stock images from randomuser.me.
- The appse ai name and logo, and the other app logos, belong to their owners.

## Built with

Next.js, React, TypeScript and Tailwind CSS, using Claude and Antigravity.

More detail: [PROJECT.md](PROJECT.md) and [DESIGN-DECISIONS.md](DESIGN-DECISIONS.md).
