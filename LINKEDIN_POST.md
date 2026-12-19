Two patients ask for the same 10 AM appointment. Both requests pass the calendar check. Who gets the slot?

That question shaped how we built our bilingual Telegram clinic assistant in n8n.

The assistant handles the conversation in Arabic or English. A JavaScript step checks the Telegram chat ID, booking limits and appointment ownership before the workflow can make changes.

For competing bookings, the workflow reads Google Sheets again after saving. The first confirmed row for that time wins. The other branch removes the duplicate calendar event, marks the row as cancelled and emails the patient.

Testing uncovered a gap. If the second read finds no matching rows, the current code still treats the booking as a win. Our next improvement would be to pause confirmation until the booking can be verified.

We also built a separate document assistant. It indexes new Google Drive files using Gemini embeddings and Supabase pgvector. The chat prompt asks the assistant to name its source or say when the files don’t contain the answer.

We ran eight local checks on the booking logic. Document indexing was tested separately. Live end-to-end validation is still pending.

We worked on both workflows together.

Abdallah Ragab · Anas Okka · Mohamed Rabea · Youssef Joseph

How would you handle two simultaneous bookings if Google Sheets had to stay part of the workflow?

#n8n #WorkflowAutomation #AIEngineering #RAG #Supabase
