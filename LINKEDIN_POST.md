During my two weeks at the Egyptian Banking Institute (EBI), I worked with Abdallah Ragab, Anas Okka and Youssef Joseph on two n8n projects as part of our data science and analytics training.

One of the most useful tests we ran was trying to cancel someone else’s appointment.

We’d built a Telegram assistant that lets patients book, check and cancel clinic appointments in Arabic or English. In the test, we gave one patient the other’s booking reference. The workflow checked the Telegram chat ID against the booking record and rejected the request.

Our second project was a document assistant. We used Gemini and Supabase to index files from Google Drive and designed the chat to point back to the source file. Our test plan includes asking about dental coverage using a handbook that never mentions it. The answer we’re looking for is simply “The handbook doesn’t say.”

What stuck with me was how useful those negative examples were. They made us spell out exactly when the assistant should act, when it should stop, and why.

We’ve shared the workflows, diagrams and local tests here.
https://github.com/mohamedr456/n8n_Clinic

#n8n #DataScience #RAG
