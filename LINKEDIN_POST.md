During our two weeks at the Egyptian Banking Institute (EBI), Abdallah Ragab, Anas Okka, Youssef Joseph and I built two n8n projects as part of our data science and analytics training.

One detail I liked about our clinic assistant was how it handled cancellations. Patients could book and cancel appointments on Telegram in Arabic or English. But knowing a booking reference wasn’t enough. We tested what would happen if one patient tried to cancel another’s appointment. The workflow checked the Telegram chat ID against the booking record and turned the request down.

For our second project, we used Gemini and Supabase to build a search assistant for Google Drive. We designed it to show which file an answer came from and say when the files didn’t cover the question.

My biggest takeaway was how much you learn from testing what an assistant should refuse to do.

We’ve shared both workflows and the setup notes on GitHub.
https://github.com/mohamedr456/n8n_Clinic

#n8n #DataScience #RAG
