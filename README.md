# Clinic Assistant & Document Search

**Two independent n8n workflows** · Arabic and English appointment booking · Document retrieval with source filenames

A patient wants to change a booking without seeing anyone else’s schedule. A doctor needs to see the entire day. A separate document assistant needs to explain where an answer came from. We explored these problems through two prototypes that share an automation platform but have separate triggers and data stores.

[Booking walkthrough](#booking-walkthrough) · [Document search](#document-search) · [Full workflow maps](WORKFLOWS.md) · [Setup](#run-the-project) · [Test results](#what-we-tested)

## Team Members

We designed and worked on both workflows together.

| Name | GitHub | LinkedIn |
| --- | --- | --- |
| Abdallah Ragab | [@abdallah-ragab](https://github.com/abdallah-ragab) | [Abdallah Ragab](https://www.linkedin.com/in/abdallah-ragab-819b15356/) |
| Anas Okka | [@OKKA5](https://github.com/OKKA5) | [Anas Okka](https://www.linkedin.com/in/anas-okka-a4a32b263/) |
| Mohamed Rabea | [@mohamedr456](https://github.com/mohamedr456) | [Mohamed Rabea](https://www.linkedin.com/in/mohamed-rabea-991373261/) |
| Youssef Joseph | [@Jox7](https://github.com/Jox7) | [Youssef Joseph](https://www.linkedin.com/in/youssef-joseph/) |

## Booking walkthrough

**What if two people book the same 10 AM slot?** Calendar availability can change between a read and a write. Our clinic prototype checks the saved bookings a second time and includes a cleanup path for competing requests.

<p align="center">
  <img src="docs/02-Booking-workflow.svg" width="48%" alt="From private Telegram text to a reservation" />
  <img src="docs/01-Booking-conflict.svg" width="48%" alt="Two competing requests and the first confirmed row rule" />
</p>

*Illustrated paths from the exported workflow. [Explore the node connections](WORKFLOWS.md#clinic-assistant).*

### Follow one request

A patient sends “ممكن أحجز يوم السبت الساعة ١٠ الصبح؟” in a private Telegram chat. The agent collects the missing details. The following sequence illustrates the successful path with an available future Saturday.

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

**Example acceptance test.** Upload a fictional handbook that explicitly grants 21 leave days. Ask about leave, then ask about a dental policy absent from the file. Expect the filename with the first answer and a missing-information reply for the second.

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
