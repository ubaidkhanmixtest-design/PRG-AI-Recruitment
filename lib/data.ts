// PRG AI Recruitment — UI data model + fictional seed data (demo mode).
// With Supabase env vars configured, data loads/saves via lib/supabaseData.ts;
// without them, data lives in localStorage with these samples.

export type Rec = Record<string, any>;
export interface DB {
  employers: Rec[]; demands: Rec[]; vacancies: Rec[]; candidates: Rec[];
  applications: Rec[]; interviews: Rec[]; agents: Rec[]; payments: Rec[];
  messages: Rec[]; activity: Rec[];
}

export const STAGES = ["Applied","Screening","Shortlisted","Interview","Selected","Medical","Visa","Protector","Ticketing","Deployed","Rejected"];
export const COUNTRIES = ["Saudi Arabia","Bulgaria","Serbia","Turkey","UAE","Qatar","Romania","Croatia"];
export const TRADES = ["Welder","Electrician","Plumber","Mason","Carpenter","Steel Fixer","Driver","Cook","Waiter","Cleaner","Machine Operator","HVAC Technician","Painter","Helper"];
export const DOC_TYPES = ["Passport","CNIC","CV","Medical Report","Visa Copy","Protector","Ticket"];

const docs = (done: string[]) => Object.fromEntries(DOC_TYPES.map(d => [d, done.includes(d) ? "Received" : "Pending"]));

export const seed: DB = {
  employers: [
    { id:"emp1", company:"Al-Noor Construction Co.", country:"Saudi Arabia", contact:"Ahmed Raza (sample)", email:"hr@example.com", phone:"+966-5xx-xxxxxxx", industry:"Construction", status:"Active", agreement:"Signed" },
    { id:"emp2", company:"Balkan Manufacturing Group", country:"Bulgaria", contact:"Maria Petrova (sample)", email:"jobs@example.com", phone:"+359-8x-xxxxxxx", industry:"Manufacturing", status:"Active", agreement:"Signed" },
    { id:"emp3", company:"Anadolu Hospitality Ltd.", country:"Turkey", contact:"Emre Yilmaz (sample)", email:"careers@example.com", phone:"+90-5xx-xxxxxxx", industry:"Hospitality", status:"Active", agreement:"Pending" },
    { id:"emp4", company:"Danube Builders d.o.o.", country:"Serbia", contact:"Nikola Jovic (sample)", email:"office@example.com", phone:"+381-6x-xxxxxxx", industry:"Construction", status:"Active", agreement:"Signed" },
  ],
  demands: [
    { id:"dem1", employerId:"emp1", title:"Welders & Steel Fixers — Riyadh Project", workers:40, trade:"Welder", salary:"SAR 1,800 + overtime", benefits:"Accommodation, transport, medical", duration:"2 years", skills:"MIG welding, steel fixing, site safety", status:"Open" },
    { id:"dem2", employerId:"emp2", title:"Machine Operators — Sofia Plant", workers:25, trade:"Machine Operator", salary:"EUR 900", benefits:"Accommodation, meals", duration:"1 year", skills:"CNC basics, machine operation", status:"Open" },
    { id:"dem3", employerId:"emp3", title:"Hotel Staff — Antalya Season", workers:15, trade:"Waiter", salary:"USD 700 + tips", benefits:"Accommodation, meals, uniform", duration:"1 year", skills:"English speaking, customer service", status:"Open" },
  ],
  vacancies: [
    { id:"vac1", employerId:"emp1", demandId:"dem1", title:"MIG Welder", country:"Saudi Arabia", trade:"Welder", required:20, salary:"SAR 1,800", skills:"MIG welding, fabrication, site safety", status:"Open" },
    { id:"vac2", employerId:"emp1", demandId:"dem1", title:"Steel Fixer", country:"Saudi Arabia", trade:"Steel Fixer", required:20, salary:"SAR 1,600", skills:"Steel fixing, rebar, shuttering", status:"Open" },
    { id:"vac3", employerId:"emp2", demandId:"dem2", title:"Machine Operator", country:"Bulgaria", trade:"Machine Operator", required:25, salary:"EUR 900", skills:"CNC basics, machine operation, quality check", status:"Open" },
    { id:"vac4", employerId:"emp3", demandId:"dem3", title:"Waiter", country:"Turkey", trade:"Waiter", required:15, salary:"USD 700", skills:"English speaking, customer service, hotel service", status:"Open" },
    { id:"vac5", employerId:"emp4", demandId:"", title:"Mason", country:"Serbia", trade:"Mason", required:10, salary:"EUR 850", skills:"Masonry, plaster, tiling", status:"Open" },
  ],
  candidates: [
    { id:"can1", name:"Ali Hassan (sample)", trade:"Welder", experience:6, education:"Matric + Welding Diploma", country:"Saudi Arabia", city:"Lahore", phone:"03xx-xxxxxxx", passport:"XX0000001 (sample)", cnic:"00000-0000001-1 (sample)", skills:"MIG welding, fabrication, site safety", status:"Selected", agentId:"agt1", medicalStatus:"Fit", visaStatus:"Issued", visaExpiry:"2027-06-30", docs:docs(["Passport","CNIC","CV","Medical Report","Visa Copy"]) },
    { id:"can2", name:"Bilal Ahmed (sample)", trade:"Steel Fixer", experience:4, education:"Middle", country:"Saudi Arabia", city:"Faisalabad", phone:"03xx-xxxxxxx", passport:"XX0000002 (sample)", cnic:"00000-0000002-1 (sample)", skills:"Steel fixing, rebar", status:"Interview", agentId:"agt1", medicalStatus:"Pending", visaStatus:"Not Applied", visaExpiry:"", docs:docs(["Passport","CNIC","CV"]) },
    { id:"can3", name:"Usman Tariq (sample)", trade:"Machine Operator", experience:5, education:"DAE Mechanical", country:"Bulgaria", city:"Gujranwala", phone:"03xx-xxxxxxx", passport:"XX0000003 (sample)", cnic:"00000-0000003-1 (sample)", skills:"CNC basics, machine operation, quality check", status:"Shortlisted", agentId:"agt2", medicalStatus:"Pending", visaStatus:"Not Applied", visaExpiry:"", docs:docs(["Passport","CNIC","CV"]) },
    { id:"can4", name:"Hassan Raza (sample)", trade:"Waiter", experience:3, education:"Intermediate", country:"Turkey", city:"Islamabad", phone:"03xx-xxxxxxx", passport:"XX0000004 (sample)", cnic:"00000-0000004-1 (sample)", skills:"English speaking, customer service, hotel service", status:"Screening", agentId:"", medicalStatus:"Pending", visaStatus:"Not Applied", visaExpiry:"", docs:docs(["CNIC","CV"]) },
    { id:"can5", name:"Imran Shah (sample)", trade:"Mason", experience:8, education:"Primary", country:"Serbia", city:"Peshawar", phone:"03xx-xxxxxxx", passport:"XX0000005 (sample)", cnic:"00000-0000005-1 (sample)", skills:"Masonry, plaster, tiling", status:"Selected", agentId:"agt2", medicalStatus:"Fit", visaStatus:"Applied", visaExpiry:"", docs:docs(["Passport","CNIC","CV","Medical Report"]) },
    { id:"can6", name:"Kamran Iqbal (sample)", trade:"Electrician", experience:7, education:"DAE Electrical", country:"Saudi Arabia", city:"Karachi", phone:"03xx-xxxxxxx", passport:"XX0000006 (sample)", cnic:"00000-0000006-1 (sample)", skills:"Industrial wiring, panel work", status:"New", agentId:"", medicalStatus:"Pending", visaStatus:"Not Applied", visaExpiry:"", docs:docs(["CNIC"]) },
    { id:"can7", name:"Shahid Mehmood (sample)", trade:"Welder", experience:3, education:"Matric", country:"Saudi Arabia", city:"Multan", phone:"03xx-xxxxxxx", passport:"XX0000007 (sample)", cnic:"00000-0000007-1 (sample)", skills:"MIG welding, grinding", status:"Screening", agentId:"agt1", medicalStatus:"Pending", visaStatus:"Not Applied", visaExpiry:"", docs:docs(["Passport","CNIC"]) },
    { id:"can8", name:"Arslan Khan (sample)", trade:"Driver", experience:9, education:"Matric", country:"Saudi Arabia", city:"Rawalpindi", phone:"03xx-xxxxxxx", passport:"XX0000008 (sample)", cnic:"00000-0000008-1 (sample)", skills:"HTV driving, route knowledge", status:"Deployed", agentId:"agt2", medicalStatus:"Fit", visaStatus:"Issued", visaExpiry:"2027-01-15", docs:docs(DOC_TYPES) },
  ],
  applications: [
    { id:"app1", candidateId:"can1", vacancyId:"vac1", stage:"Visa", notes:"Visa issued, protector next.", history:[{stage:"Applied",date:"2026-11-20",note:"Application created"},{stage:"Selected",date:"2026-11-28",note:"Employer approved"},{stage:"Visa",date:"2026-12-03",note:"Visa issued"}] },
    { id:"app2", candidateId:"can2", vacancyId:"vac2", stage:"Interview", notes:"Employer interview scheduled.", history:[{stage:"Applied",date:"2026-11-25",note:"Application created"},{stage:"Interview",date:"2026-12-02",note:"Interview scheduled"}] },
    { id:"app3", candidateId:"can3", vacancyId:"vac3", stage:"Shortlisted", notes:"CV sent to employer.", history:[{stage:"Applied",date:"2026-11-27",note:"Application created"},{stage:"Shortlisted",date:"2026-12-01",note:"Shortlisted by recruiter"}] },
    { id:"app4", candidateId:"can5", vacancyId:"vac5", stage:"Medical", notes:"Medical fit, visa applied.", history:[{stage:"Applied",date:"2026-11-18",note:"Application created"},{stage:"Medical",date:"2026-12-01",note:"Medical fit"}] },
    { id:"app5", candidateId:"can8", vacancyId:"vac1", stage:"Deployed", notes:"Deployed successfully.", history:[{stage:"Applied",date:"2026-10-10",note:"Application created"},{stage:"Deployed",date:"2026-11-15",note:"Worker deployed"}] },
    { id:"app6", candidateId:"can4", vacancyId:"vac4", stage:"Screening", notes:"English test pending.", history:[{stage:"Applied",date:"2026-12-02",note:"Application created"}] },
  ],
  interviews: [
    { id:"int1", candidateId:"can2", employerId:"emp1", date:"2026-12-08", mode:"Video Call", result:"Pending", feedback:"" },
    { id:"int2", candidateId:"can1", employerId:"emp1", date:"2026-11-28", mode:"Video Call", result:"Passed", feedback:"Strong welding test (sample feedback)." },
    { id:"int3", candidateId:"can5", employerId:"emp4", date:"2026-11-26", mode:"In Person", result:"Passed", feedback:"Experienced mason (sample feedback)." },
  ],
  agents: [
    { id:"agt1", name:"Agent One (sample)", area:"Punjab", phone:"03xx-xxxxxxx", commission:5, status:"Active" },
    { id:"agt2", name:"Agent Two (sample)", area:"KPK", phone:"03xx-xxxxxxx", commission:4, status:"Active" },
  ],
  payments: [
    { id:"pay1", partyType:"Candidate", party:"Ali Hassan (sample)", type:"Processing Fee", amount:150000, paid:100000, receipt:"RCPT-001", date:"2026-11-29" },
    { id:"pay2", partyType:"Candidate", party:"Imran Shah (sample)", type:"Processing Fee", amount:180000, paid:180000, receipt:"RCPT-002", date:"2026-11-30" },
    { id:"pay3", partyType:"Employer", party:"Al-Noor Construction Co.", type:"Service Charges", amount:500000, paid:250000, receipt:"RCPT-003", date:"2026-12-01" },
    { id:"pay4", partyType:"Expense", party:"Medical Center (sample)", type:"Medical Expense", amount:25000, paid:25000, receipt:"EXP-001", date:"2026-12-01" },
  ],
  messages: [
    { id:"msg1", partyType:"Employer", party:"Al-Noor Construction Co.", channel:"Email", summary:"Sent shortlisted welder CVs (sample log).", date:"2026-12-02" },
    { id:"msg2", partyType:"Candidate", party:"Bilal Ahmed (sample)", channel:"WhatsApp", summary:"Informed about interview date (sample log).", date:"2026-12-03" },
    { id:"msg3", partyType:"Candidate", party:"Ali Hassan (sample)", channel:"Call", summary:"Visa issued, protector guidance given (sample log).", date:"2026-12-03" },
  ],
  activity: [
    { id:"act1", text:"Application of Ali Hassan (sample) moved to Visa", date:"2026-12-03" },
    { id:"act2", text:"New candidate Hassan Raza (sample) registered", date:"2026-12-02" },
    { id:"act3", text:"Payment RCPT-003 received from employer", date:"2026-12-01" },
  ],
};

// UUIDs so records created in Supabase mode can be inserted directly.
export const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2, 9);
export const today = () => new Date().toISOString().slice(0, 10);
export const money = (n: number) => "PKR " + Number(n || 0).toLocaleString("en-PK");
