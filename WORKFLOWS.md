# Workflow maps

These diagrams follow the connections in the two JSON exports. Solid arrows show execution paths. Dashed arrows connect models, memory, tools and data loaders. The three sticky notes are omitted. In the clinic workflow, `manage_appointments` calls the separate `Appointment Request` entry point in the same workflow.

## Clinic Assistant

```mermaid
flowchart TD
  N0["Telegram Trigger"]
  N1["Private Chat With Text?"]
  N2["Clinic AI Receptionist"]
  N3["Groq Chat Model"]
  N4["Patient Memory"]
  N5["manage_appointments"]
  N6["Ask For Private Text"]
  N7["Send Reply"]
  N8["Send Error Message"]
  N9["Appointment Request"]
  N10["Get My Bookings"]
  N11["Check Rules"]
  N12["Route"]
  N13["Check Calendar"]
  N14["Free And Reserving?"]
  N15["Create Event"]
  N16["Save Booking"]
  N17["Slot Result"]
  N18["Delete Event"]
  N19["Mark Cancelled"]
  N20["Cancellation Result"]
  N21["Direct Result"]
  N22["Send Confirmation Email"]
  N23["Reservation Result"]
  N24["Undo Event"]
  N25["Reservation Failed"]
  N26["Backup Chat Model"]
  N27["Recheck Slot"]
  N28["First To Book?"]
  N29["Slot Still Mine?"]
  N30["Remove Duplicate Event"]
  N31["Mark Duplicate Cancelled"]
  N32["Lost The Slot?"]
  N33["Send Slot Taken Email"]
  N34["Slot Taken Result"]
  N35["Cancelled By Doctor?"]
  N36["Send Apology Email"]
  N0 --> N1
  N1 -->|yes| N2
  N1 -->|no| N6
  N2 -->|reply| N7
  N2 -->|error| N8
  N3 -. languageModel .-> N2
  N4 -. memory .-> N2
  N5 -. tool .-> N2
  N9 --> N10
  N10 --> N11
  N11 --> N12
  N12 -->|slot| N13
  N12 -->|cancel| N18
  N12 -->|reply| N21
  N13 --> N14
  N14 -->|yes| N15
  N14 -->|no| N32
  N15 --> N16
  N16 -->|saved| N27
  N16 -->|error| N24
  N18 --> N19
  N22 --> N23
  N24 --> N25
  N26 -. languageModel .-> N2
  N32 -->|yes| N33
  N32 -->|no| N17
  N27 --> N28
  N28 --> N29
  N29 -->|yes| N22
  N29 -->|no| N30
  N30 --> N31
  N31 --> N33
  N33 --> N34
  N19 --> N35
  N35 -->|yes| N36
  N35 -->|no| N20
  N36 --> N20
```

## Document Assistant

```mermaid
flowchart TD
  N0["New File In Folder"]
  N1["Download File"]
  N2["Save To Supabase"]
  N3["Embed Chunks"]
  N4["Read File"]
  N5["Split Into Chunks"]
  N6["Embed Question"]
  N7["search_documents"]
  N8["Chat Memory"]
  N9["Gemini Chat Model"]
  N10["Document Assistant"]
  N11["Chat"]
  N0 --> N1
  N1 --> N2
  N3 -. embedding .-> N2
  N4 -. document .-> N2
  N5 -. textSplitter .-> N4
  N6 -. embedding .-> N7
  N7 -. tool .-> N10
  N8 -. memory .-> N10
  N9 -. languageModel .-> N10
  N11 --> N10
```
