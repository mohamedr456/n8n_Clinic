# n8n · Clinic Assistant & Document Search

We built these two prototypes together while applying what we learned in the two-week data science and analytics training at the Egyptian Banking Institute (EBI). Both start with a conversation. What happens next depends on what the user is asking for.

| | Clinic Assistant | Document Assistant |
| --- | --- | --- |
| Example request | “Cancel my appointment on Saturday.” | “How many leave days can I carry over?” |
| What the workflow checks | Who sent the message, who owns the booking and whether it is still upcoming | Which passages from uploaded files are relevant to the question |
| What it can do | Change Calendar events and booking records, then attempt an email notification | Retrieve up to five passages and ask Gemini to answer with a filename |
| Where to start | [Clinic export](Clinic%20Assistant%20%28Merged%29.json) · [Booking walkthrough](#booking-walkthrough) | [RAG export](RAG%20-%20Drive%20to%20Supabase%20Chat.json) · [Document search](#document-search) |

### Which version is documented here?

The walkthrough and tests below describe the **39-node clinic export** in this repository. The **29-node clinic workflow** reviewed through n8n MCP sends a confirmation after saving and restricts cancellations to the booking owner. The export adds a second slot check, duplicate cleanup and doctor-initiated cancellations with an email notification.

The **13-node document assistant** runs independently. Its description comes from the supplied export. Neither workflow sends appointment records to the document index.

[Full workflow maps](WORKFLOWS.md) · [Setup](#run-the-project) · [Tests and limitations](#what-we-tested) · [Technical notes and SQL](CONTEXT.md)

## Team Members

We designed and worked on both workflows together.

| Name | GitHub | LinkedIn |
| --- | --- | --- |
| Abdallah Ragab | [@abdallah-ragab](https://github.com/abdallah-ragab) | [Abdallah Ragab](https://www.linkedin.com/in/abdallah-ragab-819b15356/) |
| Anas Okka | [@OKKA5](https://github.com/OKKA5) | [Anas Okka](https://www.linkedin.com/in/anas-okka-a4a32b263/) |
| Mohamed Rabea | [@mohamedr456](https://github.com/mohamedr456) | [Mohamed Rabea](https://www.linkedin.com/in/mohamed-rabea-991373261/) |
| Youssef Joseph | [@Jox7](https://github.com/Jox7) | [Youssef Joseph](https://www.linkedin.com/in/youssef-joseph/) |
<img width="816" height="440" alt="Screenshot 2026-12-20 112548" src="https://github.com/user-attachments/assets/876dd560-e98f-4e77-93de-6e0de415ba75" />

<img width="737" height="445" alt="Screenshot 2026-12-20 112658" src="https://github.com/user-attachments/assets/6762d44f-f703-47e9-9f40-c3e6f93a6011" />


## Booking walkthrough

A patient sends **“ممكن أحجز يوم السبت الساعة ١٠ الصبح؟”** (“Could I book Saturday at 10 AM?”). The Groq agent asks for missing details, summarizes the request and asks for confirmation. Its appointment tool passes the Telegram chat ID separately from the details the model extracts.

The distinction matters when a patient knows someone else’s booking reference. In our local test, patient B supplied patient A’s reference. The rules node rejected the request before it could reach the Calendar deletion step.

### From request to confirmation

The diagram follows a reservation through the exported nodes. It also shows why checking availability once can leave two patients competing for the same time.

```mermaid
sequenceDiagram
    participant T as Telegram
    participant A as Groq agent
    participant R as Appointment rules
    participant S as Google Sheets
    participant C as Calendar
    T->>A: Private text and chat ID
    A->>R: Request a reservation
    R->>S: Read confirmed appointments
    R->>R: Check identity, time and limits
    R->>C: Check availability and create event
    C-->>R: Event ID
    R->>S: Append booking with event ID
    R->>S: Read slot again
    alt First confirmed row belongs to this booking
        R->>R: Attempt confirmation via Gmail
        R-->>A: Reservation success
    else Another confirmed row comes first
        R->>C: Remove duplicate event
        R->>S: Mark duplicate cancelled
        R-->>A: Slot taken
    end
    A-->>T: Reply in the patient's language
```

### Who can do what?

| Request | Decision |
| --- | --- |
| List my appointments | Return only upcoming confirmed rows for the Telegram chat ID. |
| Cancel a booking | Match an upcoming booking reference against the caller’s own rows. The configured doctor can cancel any upcoming booking. |
| Show the daily schedule | Restrict the schedule to the doctor. The free slots are calculated from Sheets, so unrelated Calendar events may still block a reservation. |
| Book a new appointment | Validate name, email and time. Reject duplicates and more than two upcoming bookings per patient. |

The tool maps `chat_id` directly from the Telegram trigger. The agent supplies the requested action and appointment details. The JavaScript node `Check Rules` applies the access checks. Typing “I’m the doctor” cannot change the mapped ID.

**Clinic hours** · Saturday through Thursday, 10:00–18:00 Cairo time. Appointments start on the hour or half hour, with the last start at 17:30. The booking window extends 30 days ahead.

### Cancellation and rescheduling

The cancellation branch deletes the Calendar event, marks the matching sheet row as cancelled and checks who initiated the action. A doctor-initiated cancellation triggers an apology email. A patient cancelling their own booking skips that email.

Rescheduling uses two operations. The prompt instructs the agent to reserve the new time before cancelling the old one. This protects the existing appointment when the new slot is unavailable, but a patient already at the two-booking limit cannot reserve a third slot.

<details>
<summary>View the reservation and competing-booking diagrams</summary>

<p align="center">
  <img src="docs/02-Booking-workflow.svg" width="48%" alt="From private Telegram text to a reservation" />
  <img src="docs/01-Booking-conflict.svg" width="48%" alt="Two competing requests and the first confirmed row rule" />
</p>

</details>

### Failure handling

- **Sheets write fails after event creation.** The error branch attempts to delete the Calendar event and returns a failed reservation.
- **Two confirmed bookings share a start time.** The first matching sheet row wins. The later branch attempts cleanup and a slot-taken email. This depends on row order and cannot guarantee exclusive access.
- **No matching rows appear on recheck.** The current code still returns `won: true`. A safer next step is to retry the read and withhold confirmation until the booking is visible.
- **Gmail fails.** Email nodes continue after errors. A successful booking result alone cannot confirm delivery.

## Document search

<img align="right" src="docs/04-Document-workflow.svg" width="37%" alt="Drive indexing and question retrieval" />

The second workflow explores retrieval-augmented generation (RAG) over a dedicated Drive folder. It has no connection to the appointment sheet.

**Indexing.** A file-created event starts a download. The loader keeps the file ID and filename with the text. A recursive splitter creates overlapping chunks. Gemini embeds them and Supabase stores the vectors alongside their source text.

**Questions.** The chat agent can call `search_documents` to retrieve up to five matches through `match_documents`. Its prompt asks for the source filename and a clear response when evidence is missing. The chat side still needs live verification.

**Try it with a fictional document.** Create `Handbook.txt` containing “Employees may carry over up to six days of unused leave.” Upload it after enabling the trigger. Check that the stored chunks include `file_name` and `file_id`.

| Ask | Expected response |
| --- | --- |
| How many days can I carry over? | Six days, citing `Handbook.txt`. |
| ينفع أرحّل كام يوم للسنة الجاية؟ | The same answer in Arabic, with the source. |
| Does the company cover dental care? | The document does not say. |

These are acceptance criteria for the chat path. The retrieval prompt alone cannot guarantee them.

Edits and deletions are not synchronized. Repeated indexing can create duplicate chunks.

<br clear="right" />

## What we tested

<img align="right" src="docs/03-Rule-tests.svg" width="37%" alt="Selected Node.js test output for synthetic bookings" />

**Eight local checks passed.** Run `node tests/booking.cjs` from the repository root with Node.js. The [test script](tests/booking.cjs) executes two JavaScript nodes from the trusted clinic export using mock inputs and a fixed clock.

Four checks cover identity and access. Four cover row ordering, cancelled rows and the empty recheck. The last check records an existing weakness so it can be reproduced.

The [project notes](CONTEXT.md) report a previous manual indexing run that produced two chunks. Live Telegram conversations, Calendar writes, email delivery and source-grounded chat answers still require end-to-end testing.

<br clear="right" />

## Run the project

Both exports are inactive. Use synthetic data, a private test bot and dedicated test accounts.

1. Import [Clinic Assistant](Clinic%20Assistant%20%28Merged%29.json) or [Drive to Supabase Chat](RAG%20-%20Drive%20to%20Supabase%20Chat.json) into n8n. Each workflow runs independently.
2. **Clinic** — connect Telegram, Groq, Google Sheets, Calendar and Gmail. Replace `YOUR_DOCTOR_CHAT_ID` in both the agent prompt and `Check Rules`. Select the spreadsheet, tab and calendar in every relevant node. Create the header row below.
3. **Document search** — connect Drive, Gemini and Supabase. Apply the [database setup](CONTEXT.md#23-supabase-setup), select a test folder and use the same embedding model on both paths. Match the configured 3,072 dimensions. Confirm the available chat model before testing.
4. Check the two-patient example with separate test accounts. Verify both the sheet and calendar after cancellation. Test retrieval with a fictional file before enabling triggers.

```csv
booking_id,patient_name,start_at,end_at,status,chat_id,email,event_id
```

Keep credentials in n8n. The clinic prototype reads the full sheet on each request. Before considering real patient data, review access, retention, external model processing and concurrency controls.
