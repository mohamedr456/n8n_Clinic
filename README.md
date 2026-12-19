# AI Automation n8n workflows: a Telegram clinic bot and a Drive-to-Supabase RAG assistant

Two automations built with [n8n](https://n8n.io), AI agents and free-tier services.

| Workflow | What it does | Stack |
|---|---|---|
| **Clinic Assistant (Merged)** | A Telegram receptionist that books, lists and cancels appointments. Only the doctor can see the schedule | Telegram, Groq (LLM), Google Calendar, Google Sheets, Gmail |
| **RAG - Drive to Supabase Chat** | Index files from a Drive folder, then chat with them | Google Drive, Gemini (embeddings and chat), Supabase pgvector |

## Files

- `Clinic Assistant (Merged).json`: importable n8n workflow
- `RAG - Drive to Supabase Chat.json`: importable n8n workflow
- `CONTEXT.md`: full technical documentation (architecture, rules, SQL, test plan)
- `LINKEDIN_POST.md`: a post about the project

## 1. Clinic Assistant

Patients chat with the bot on Telegram, in English or Arabic, and can book, list and cancel their own appointments. The doctor can also see the day's booked and free slots and cancel any booking.

Highlights:
- **Authorisation in code, not in the prompt.** The user's identity comes from Telegram, and a Code node enforces every rule, so the model cannot be talked into leaking schedules.
- **Race-condition handling.** If two people book the same slot at the same moment, one wins. The other gets an email saying someone just booked it.
- **Doctor cancellations** send the patient an apology email.
- **Resilience.** A backup model and retries cope with rate limits.
- **Calendar and Sheet kept in sync**, with a rollback if saving fails.

Rules: Saturday to Thursday, 10:00 to 18:00, 30-minute slots, up to 30 days ahead, at most 2 upcoming bookings per patient.

```
Telegram -> AI agent -> manage_appointments tool
                           -> Check Rules -> Calendar / Sheet / Gmail
```

### Setup
1. Create a Telegram bot with BotFather.
2. Create a Google Sheet with the columns `booking_id, patient_name, start_at, end_at, status, chat_id, email, event_id`, and a Google Calendar.
3. Import the JSON, then set the credentials (Telegram, Groq, Google Sheets, Google Calendar, Gmail).
4. Replace the sheet id and calendar id, and the doctor's chat id (in `Check Rules` and in the AI system message).
5. Publish.

## 2. RAG: Drive to Supabase

Upload a file to a Drive folder. The workflow downloads it, splits it into 1000-character chunks (200 overlap), embeds them with Gemini and stores them in Supabase. A chat agent searches those chunks and answers with the source file name. If the answer is not in the files, it says so.

```
Drive upload -> download -> chunk -> embed -> Supabase (pgvector)
Chat question -> embed -> similarity search -> Gemini answers from the results
```

### Setup
1. Create a Supabase project and run the SQL in `CONTEXT.md` section 2.3. This includes the `grant` lines.
2. Create a Drive folder and put its id in the trigger node.
3. Import the JSON, then set the credentials (Google Drive, Supabase secret key, Gemini API key).
4. Publish, upload a file and ask questions in the Chat panel.

Limits: only new files are indexed, with no edit or delete sync. Free Gemini usage may be used by Google, so do not upload private documents.

## Security notes

- Both templates are inactive. Reconnect credentials in n8n. Replace `YOUR_DOCTOR_CHAT_ID` in both locations and select your spreadsheet, sheet tab, calendar and Drive folder in every relevant node. Test with synthetic data before activation.
- Never commit API keys. n8n stores credentials separately from workflows.
- Keep the Supabase `service_role` key server-side only.

## Learning notes

The RAG workflow mirrors the manual steps of a Python RAG pipeline: chunk, embed, store, retrieve, generate. Each n8n node corresponds to one of those steps.
