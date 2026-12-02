import json
def B(t,tone): return {"t":t,"tone":tone}
dash = {
 "user":{"name":"Dr. Amelia Hart","initials":"AH","role":"Administrator","first":"Amelia"},
 "date":"Tuesday 24 November 2026",
 "kpis":[
  {"label":"Total patients","value":"12,486","delta":"▲ 4.2% this month","tone":"success","icon":"users","bg":"tealsoft"},
  {"label":"Total doctors","value":"248","delta":"▲ 6 new this month","tone":"success","icon":"doctor","bg":"infosoft"},
  {"label":"Available beds","value":"118","delta":"25.7% of capacity","tone":"success","icon":"bed","bg":"successsoft"},
  {"label":"Occupied beds","value":"312","delta":"67.8% of capacity","tone":"danger","icon":"bed","bg":"warningsoft"},
  {"label":"Today's appointments","value":"186","delta":"▲ 12 vs yesterday","tone":"success","icon":"calendar","bg":"neutralsoft"},
  {"label":"Revenue (MTD)","value":"£4.82M","delta":"▲ 8.1% vs Oct","tone":"success","icon":"cash","bg":"tealsoft"}],
 "months":["Dec","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov"],
 "admissions":[350,388,410,427,416,457,479,468,492,520,509,548],
 "discharges":[328,364,383,397,388,432,454,446,473,498,490,531],
 "beds":{"occupied":312,"available":118,"reserved":30,"total":460,"wards":14},
 "departments":[["Paediatrics",94,"1,102"],["Cardiology",92,"1,284"],["Maternity",90,"968"],["Orthopaedics",88,"1,051"],["Neurology",85,"742"],["Oncology",81,"615"]],
 "emergency":{"critical":4,"urgent":11,"stable":19,"capacity":82,"triage":"6 min","ambulances":3,"admitted":27},
 "registrations":[
  ["PT-100482","Olivia Bennett","Cardiology","24 Nov","Admitted","info"],
  ["PT-100481","Mohammed Rahman","Orthopaedics","24 Nov","Under Treatment","warning"],
  ["PT-100480","Priya Nair","Maternity","23 Nov","Admitted","info"],
  ["PT-100479","Thomas Clarke","Neurology","23 Nov","Discharged","success"],
  ["PT-100478","Chloe Williams","Paediatrics","22 Nov","Under Treatment","warning"]],
 "appointments":[
  ["09:30","Olivia Bennett","Dr. Raj Patel · Cardiology"],["10:15","Sam Okafor","Dr. Emily Stone · Neurology"],
  ["11:00","Amira Khan","Dr. Hannah Moore · Maternity"],["11:45","Lucas Evans","Dr. Daniel Reyes · Orthopaedics"],
  ["13:30","Grace Taylor","Dr. Sofia Marin · Paediatrics"]],
 "alerts":[
  {"icon":"alert","bg":"dangersoft","title":"Oxygen supply low – Ward B","text":"Reserve at 18%. Facilities team notified.","time":"12 min ago"},
  {"icon":"clock","bg":"warningsoft","title":"A&E nearing capacity","text":"82% occupied. Consider diverting non-critical cases.","time":"28 min ago"},
  {"icon":"flask","bg":"infosoft","title":"12 lab results awaiting review","text":"Haematology and biochemistry panels are ready.","time":"1 h ago"}]}
def mod(title,sub,action,kpis,cols,rows,route=None):
    return {"title":title,"subtitle":sub,"action":action,"kpis":kpis,"columns":cols,"rows":rows}
K=lambda l,v,bg="tealsoft",i="users":{"label":l,"value":v,"bg":bg,"icon":i}
C=lambda k,l,t="text":{"key":k,"label":l,"type":t}
mods={}
mods["patients"]=mod("Patients","Registered patients and admission status","+ New patient",
 [K("Total patients","12,486"),K("Admitted","312","infosoft","bed"),K("Discharged today","47","successsoft","users"),K("Under treatment","204","warningsoft","users")],
 [C("id","Patient ID","id"),C("name","Patient","person"),C("department","Department"),C("admitted","Admitted"),C("status","Status","badge")],
 [{"id":r[0],"name":r[1],"department":r[2],"admitted":r[3],"status":B(r[4],r[5])} for r in dash["registrations"]]+
 [{"id":"PT-100477","name":"Daniel Foster","department":"Oncology","admitted":"21 Nov","status":B("Admitted","info")},
  {"id":"PT-100476","name":"Fatima Hussain","department":"Cardiology","admitted":"21 Nov","status":B("Discharged","success")}])
mods["doctors"]=mod("Doctors","Consultants and specialists","+ Add doctor",
 [K("Total doctors","248","infosoft","doctor"),K("On duty now","86","successsoft","doctor"),K("On leave","12","warningsoft","doctor"),K("New this month","6","tealsoft","doctor")],
 [C("id","Staff ID","id"),C("name","Doctor","person"),C("department","Department"),C("phone","Extension"),C("status","Status","badge")],
 [{"id":"DR-2001","name":"Dr. Raj Patel","department":"Cardiology","phone":"4101","status":B("On duty","success")},
  {"id":"DR-2002","name":"Dr. Emily Stone","department":"Neurology","phone":"4215","status":B("On duty","success")},
  {"id":"DR-2003","name":"Dr. Hannah Moore","department":"Maternity","phone":"4320","status":B("In surgery","warning")},
  {"id":"DR-2004","name":"Dr. Daniel Reyes","department":"Orthopaedics","phone":"4412","status":B("On leave","neutral")},
  {"id":"DR-2005","name":"Dr. Sofia Marin","department":"Paediatrics","phone":"4508","status":B("On duty","success")}])
mods["appointments"]=mod("Appointments","Today's schedule across departments","+ Book appointment",
 [K("Today","186","neutralsoft","calendar"),K("Completed","74","successsoft","calendar"),K("Upcoming","98","infosoft","calendar"),K("Cancelled","14","dangersoft","calendar")],
 [C("time","Time","id"),C("name","Patient","person"),C("doctor","Doctor"),C("department","Department"),C("status","Status","badge")],
 [{"time":a[0],"name":a[1],"doctor":a[2].split(" · ")[0],"department":a[2].split(" · ")[1],"status":B("Confirmed","info")} for a in dash["appointments"]])
mods["staff"]=mod("Staff","Nurses, technicians and support staff","+ Add staff",
 [K("Total staff","1,904","tealsoft","staff"),K("On shift","612","successsoft","staff"),K("Nurses","742","infosoft","staff"),K("Vacancies","23","warningsoft","staff")],
 [C("id","Staff ID","id"),C("name","Name","person"),C("role","Role"),C("shift","Shift"),C("status","Status","badge")],
 [{"id":"ST-3001","name":"Maya Collins","role":"Senior Nurse","shift":"Day","status":B("On shift","success")},
  {"id":"ST-3002","name":"Ethan Brooks","role":"Radiographer","shift":"Day","status":B("On shift","success")},
  {"id":"ST-3003","name":"Isla Mitchell","role":"Pharmacy Tech","shift":"Night","status":B("Off duty","neutral")},
  {"id":"ST-3004","name":"Noah Walker","role":"Porter","shift":"Night","status":B("Off duty","neutral")}])
mods["beds-wards"]=mod("Beds & Wards","460 beds across 14 wards","+ Assign bed",
 [K("Total beds","460","neutralsoft","bed"),K("Occupied","312","warningsoft","bed"),K("Available","118","successsoft","bed"),K("Reserved","30","infosoft","bed")],
 [C("id","Ward","id"),C("name","Name"),C("beds","Beds"),C("occupied","Occupied"),C("status","Status","badge")],
 [{"id":"W-01","name":"Cardiology Ward A","beds":"36","occupied":"31","status":B("Near full","warning")},
  {"id":"W-02","name":"Maternity Ward","beds":"40","occupied":"29","status":B("Available","success")},
  {"id":"W-03","name":"Paediatrics Ward","beds":"32","occupied":"20","status":B("Available","success")},
  {"id":"W-04","name":"Ward B (Oxygen low)","beds":"28","occupied":"26","status":B("Alert","danger")}])
mods["pharmacy"]=mod("Pharmacy","Medicine stock and prescriptions","+ New order",
 [K("Items in stock","4,820","successsoft","pill"),K("Low stock","37","warningsoft","pill"),K("Prescriptions today","312","infosoft","pill"),K("Expiring soon","9","dangersoft","pill")],
 [C("id","SKU","id"),C("name","Medicine"),C("stock","Stock"),C("expiry","Expiry"),C("status","Status","badge")],
 [{"id":"MD-501","name":"Paracetamol 500mg","stock":"2,400","expiry":"Aug 2027","status":B("In stock","success")},
  {"id":"MD-502","name":"Amoxicillin 250mg","stock":"180","expiry":"Mar 2027","status":B("Low stock","warning")},
  {"id":"MD-503","name":"Insulin Glargine","stock":"64","expiry":"Jan 2027","status":B("Low stock","warning")},
  {"id":"MD-504","name":"Salbutamol Inhaler","stock":"520","expiry":"Dec 2026","status":B("Expiring","danger")}])
mods["laboratory"]=mod("Laboratory","Test requests and results","+ New test",
 [K("Tests today","428","infosoft","flask"),K("Awaiting review","12","warningsoft","flask"),K("Completed","390","successsoft","flask"),K("Urgent","8","dangersoft","flask")],
 [C("id","Test ID","id"),C("name","Patient","person"),C("test","Test"),C("requested","Requested"),C("status","Status","badge")],
 [{"id":"LB-9001","name":"Olivia Bennett","test":"Troponin","requested":"08:40","status":B("Awaiting review","warning")},
  {"id":"LB-9002","name":"Sam Okafor","test":"Full blood count","requested":"09:05","status":B("Completed","success")},
  {"id":"LB-9003","name":"Amira Khan","test":"Glucose tolerance","requested":"09:30","status":B("In progress","info")}])
mods["billing-payments"]=mod("Billing & Payments","Invoices and payment status","+ New invoice",
 [K("Revenue (MTD)","£4.82M","tealsoft","cash"),K("Paid","£4.1M","successsoft","cash"),K("Pending","£0.54M","warningsoft","cash"),K("Overdue","£0.18M","dangersoft","cash")],
 [C("id","Invoice","id"),C("name","Patient","person"),C("amount","Amount"),C("date","Date"),C("status","Status","badge")],
 [{"id":"INV-7001","name":"Olivia Bennett","amount":"£1,240.00","date":"24 Nov","status":B("Pending","warning")},
  {"id":"INV-7002","name":"Thomas Clarke","amount":"£860.50","date":"23 Nov","status":B("Paid","success")},
  {"id":"INV-7003","name":"Chloe Williams","amount":"£2,015.00","date":"22 Nov","status":B("Overdue","danger")}])
mods["emergency"]=mod("Emergency","A&E live triage board","+ Register arrival",
 [K("Critical","4","dangersoft","alert"),K("Urgent","11","warningsoft","alert"),K("Stable","19","successsoft","alert"),K("Ambulances en route","3","infosoft","alert")],
 [C("id","Case","id"),C("name","Patient","person"),C("complaint","Complaint"),C("arrived","Arrived"),C("status","Triage","badge")],
 [{"id":"ER-0412","name":"Unknown male","complaint":"Cardiac arrest","arrived":"10:02","status":B("Critical","danger")},
  {"id":"ER-0413","name":"Hannah Price","complaint":"Fractured wrist","arrived":"10:20","status":B("Urgent","warning")},
  {"id":"ER-0414","name":"Leo Grant","complaint":"Minor laceration","arrived":"10:41","status":B("Stable","success")}])
mods["reports-analytics"]=mod("Reports & Analytics","Operational and financial reports","Export report",
 [K("Reports generated","64","infosoft","chart"),K("Scheduled","12","tealsoft","chart"),K("Avg. stay","4.2 days","neutralsoft","chart"),K("Readmission rate","6.1%","warningsoft","chart")],
 [C("id","Report","id"),C("name","Title"),C("owner","Owner"),C("period","Period"),C("status","Status","badge")],
 [{"id":"RP-01","name":"Monthly admissions","owner":"Dr. Amelia Hart","period":"Nov 2026","status":B("Ready","success")},
  {"id":"RP-02","name":"Revenue by department","owner":"Finance","period":"Nov 2026","status":B("Generating","info")},
  {"id":"RP-03","name":"Bed utilisation","owner":"Operations","period":"Q4 2026","status":B("Scheduled","neutral")}])
mods["notifications"]=mod("Notifications","Alerts that need attention","Mark all read",
 [K("Unread","8","dangersoft","bell"),K("Critical","1","dangersoft","alert"),K("Today","14","infosoft","bell"),K("Resolved","52","successsoft","bell")],
 [C("id","Ref","id"),C("name","Alert"),C("source","Source"),C("time","Time"),C("status","Priority","badge")],
 [{"id":"NT-01","name":"Oxygen supply low – Ward B","source":"Facilities","time":"12 min ago","status":B("Critical","danger")},
  {"id":"NT-02","name":"A&E nearing capacity","source":"Emergency","time":"28 min ago","status":B("Warning","warning")},
  {"id":"NT-03","name":"12 lab results awaiting review","source":"Laboratory","time":"1 h ago","status":B("Info","info")}])
mods["roles-permissions"]=mod("Roles & Permissions","Access control for staff roles","+ New role",
 [K("Roles","9","tealsoft","shield"),K("Users","1,904","infosoft","users"),K("Admins","6","warningsoft","shield"),K("Pending requests","3","neutralsoft","shield")],
 [C("id","Role ID","id"),C("name","Role"),C("users","Users"),C("access","Access"),C("status","Status","badge")],
 [{"id":"RL-1","name":"Administrator","users":"6","access":"Full access","status":B("Active","success")},
  {"id":"RL-2","name":"Doctor","users":"248","access":"Clinical records","status":B("Active","success")},
  {"id":"RL-3","name":"Receptionist","users":"54","access":"Registration, appointments","status":B("Active","success")},
  {"id":"RL-4","name":"Auditor","users":"4","access":"Read-only","status":B("Review","warning")}])
mods["settings"]=mod("Settings","Hospital and system configuration","Save changes",
 [K("Departments","18","tealsoft","settings"),K("Integrations","5","infosoft","settings"),K("Backups","Daily","successsoft","settings"),K("Version","1.0.0","neutralsoft","settings")],
 [C("id","Key","id"),C("name","Setting"),C("value","Value"),C("updated","Updated"),C("status","Status","badge")],
 [{"id":"CF-01","name":"Hospital name","value":"UELCARE","updated":"01 Nov","status":B("Saved","success")},
  {"id":"CF-02","name":"Time zone","value":"Europe/London","updated":"01 Nov","status":B("Saved","success")},
  {"id":"CF-03","name":"Session timeout","value":"30 min","updated":"12 Nov","status":B("Saved","success")}])
data={"dashboard":dash,"modules":mods}
for p in ["../frontend/src/data/hms.json","../backend/src/main/resources/data/hms.json"]:
    json.dump(data,open(p,"w"),ensure_ascii=False,indent=1)
print("ok")
