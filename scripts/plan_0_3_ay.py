# 0–3 ay bantlarını üretir (Cleveland Clinic, Sleep Foundation, Huckleberry aralıkları; Emre'nin tablo yapısında). Bir kez çalıştırıldı, 2026-11-30.
import json
p='config/sleep-plan.json'
d=json.load(open(p))
def hm(s): h,m=map(int,s.split(':')); return h*60+m
def fmt(x): return f"{x//60:02d}:{x%60:02d}"
def band(id,frm,to,latest,wake,napmax,bed,napcount,short,total,day):
    assert len(wake)==len(napmax)+1
    # tutarlılık: plan saatleri yatışa denk gelmeli
    t=hm(latest)
    for w,n in zip(wake,napmax): t+=w+n
    t+=wake[-1]
    assert t==hm(bed),(id,fmt(t),bed)
    return {"id":id,"ageMonths":{"from":frm,"to":to},
      "morningWake":{"earliest":fmt(hm(latest)-60),"latest":latest},
      "napCount":napcount,
      # Uyanıklık kısalmaz, en fazla 30 dk uzar (Emre, 2026-11-30)
      "wakeWindowsMin":[{"min":w,"max":w+30} for w in wake[:-1]],
      "bedtimeWakeWindowMin":{"min":wake[-1],"max":wake[-1]+30},
      "typicalNapMin":napmax[0],"maxNapMin":max(napmax),"napMaxMin":napmax,
      "shortNapThresholdMin":short,
      "bedtime":{"earliest":fmt(hm(bed)-75),"latest":fmt(hm(bed)+30)},
      "totalSleepHours":total,"daytimeSleepHours":day}
new=[
 band("m0",0,1,"08:30",[45]*7,[120,90,90,90,60,45],"22:00",{"min":4,"max":6},30,{"min":14,"max":17},None),
 band("m1",1,2,"08:00",[60,60,60,75,75,90],[90,90,60,60,45],"20:45",{"min":4,"max":5},30,{"min":14,"max":17},{"min":5,"max":7}),
 band("m2",2,3,"08:00",[60,60,75,75,90],[120,90,90,60],"20:00",{"min":3,"max":4},30,{"min":14,"max":17},{"min":4,"max":6}),
]
d['bands']=new+[b for b in d['bands'] if b['id'] not in ('m0-1','m2')]
d['planVersion']='2026.11d-egitmen'
d['sampleNotice']='ÖRNEK VERİ: 3–36 ay değerleri bir uyku eğitmeni tablosundan, 0–3 ay değerleri Cleveland Clinic, Sleep Foundation ve Huckleberry aralıklarından alınmıştır; uzman tarafından henüz gözden geçirilmemiştir.'
src=d['sources']
src+= [{"title":"Cleveland Clinic: Wake Windows by Age","url":"https://health.clevelandclinic.org/wake-windows-by-age"},
 {"title":"Sleep Foundation: Newborn Wake Windows","url":"https://www.sleepfoundation.org/baby-sleep/newborn-wake-windows"},
 {"title":"Huckleberry: Baby Sleep Schedule by Age","url":"https://huckleberrycare.com/blog/baby-sleep-schedule-by-age-nap-and-sleep-chart"}]
json.dump(d,open(p,'w'),ensure_ascii=False,indent=2); open(p,'a').write('\n')
print([ (b['id'],b['ageMonths']) for b in d['bands']][:5])
