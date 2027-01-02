# 21 Important Nodes in n8n

One n8n node a day, with a simple real-world workflow you can import and try right away.

I enjoy solving real-world business problems and learning alongside the community. As an official **n8n Ambassador**, I started this series to share simple, practical workflows anyone can import, explore, and build on.

Start here: [Day 0 video](https://youtu.be/noCYjQhgDV4)

## Use a workflow

1. Right-click the **Import link** for the day you want and copy it.
2. In n8n, create a new workflow, open the **⋯** menu and choose **Import from URL**. Paste the link.
3. Choose your own credentials, and replace `YOUR_SHEET_ID` or `YOUR_EMAIL` where you see them.

Prefer a file? Open the workflow, click **Download raw file**, then use **Import from File** in n8n.

## Days

| Day | Node | What you build | Import link | Sample data |
|---|---|---|---|---|
| 01 | [Form Trigger](workflows/day-01-form-trigger.json) | Workshop enquiry form saved to Google Sheets | [Import link](https://raw.githubusercontent.com/Prudhvinaraya/21-important-n8n-nodes/main/workflows/day-01-form-trigger.json) | [CSV](sample-data/day-01-workshop-registrations.csv) |

## Setup notes

**Day 01: Form Trigger**

- Create a Google Sheet with a tab named `Inquiries` and the columns `Name`, `Email` and `Topic`. You can import the sample CSV.
- Your Sheet ID is the long text between `/d/` and `/edit` in the sheet's address.
- Open **Save inquiry to sheet**, choose your Google Sheets credential and add your Sheet ID.
- Run **Capture inquiry form** and submit a test entry. A new row should appear.

## Sharing a new day

Export the workflow from n8n, then run:

```
node scripts/clean-workflow.js "path/to/export.json" workflows/day-02-edit-fields.json
```

The script removes credentials, Sheet IDs, pinned data and real email addresses before you push.
