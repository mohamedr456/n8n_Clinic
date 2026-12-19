I built two AI automations this week without writing a backend. Here is what I learned. 👇

**1. A Telegram clinic receptionist 🏥**
Patients chat in English or Arabic to book, list or cancel appointments. Everything syncs with Google Calendar, Google Sheets and Gmail.

The hardest part was not the AI. It was trust:
🔒 Only the doctor can see the schedule. The rules live in code, not in the prompt, so no clever message can unlock them.
⚡ If two people book the same slot at the same second, one wins and the other gets a polite "someone just booked it" email.
📧 When the doctor cancels, the patient gets an apology email automatically.
🛟 A backup model and retries keep it working when the free tier hits rate limits.

**2. A RAG assistant for my Google Drive 📚**
Drop a file into a folder. n8n splits it into chunks, turns them into embeddings with Gemini and stores them in Supabase (pgvector). Then I can ask questions about my files and get answers with the source file name. If the answer is not in the files, it says so instead of guessing.

Lessons:
1️⃣ Never let the model decide who the user is. Take identity from the platform.
2️⃣ Validate in code, then let the AI talk. The AI is the interface, not the security.
3️⃣ RAG is just four steps: chunk, embed, store, retrieve. Once I coded it by hand in Python, the n8n nodes made complete sense.
4️⃣ A silent database permission (one missing GRANT) can cost you an hour. Read the error message.

I'm learning backend development on the way to becoming an AI backend engineer, and building small real projects is the fastest way I've found.

The workflows and full documentation are in the repo (link in the comments).

What would you add next: WhatsApp support, reminders, or document updates syncing to the vector database?

#n8n #AI #RAG #Automation #Supabase #LLM #BackendDevelopment #Telegram #LearningInPublic
