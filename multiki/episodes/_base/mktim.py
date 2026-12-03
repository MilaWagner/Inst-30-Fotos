import json,sys
name=sys.argv[1]; data=sys.stdin.read().split()
ws=[]
for tok in data:
    w,s,e=tok.rsplit("|",2)
    w=w.replace("_"," ")
    ws.append({"w":w,"s":float(s),"e":float(e)})
json.dump({"words":ws},open(f"{name}/video/src/timings.json","w"),ensure_ascii=False)
print(len(ws))
