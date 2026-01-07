const express = require("express");
const fs = require("fs");
const { execSync } = require("child_process");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/run",(req,res)=>{
  const { code, tests } = req.body;

  fs.writeFileSync("temp.cpp", code);

  try{
    execSync("g++ temp.cpp -o temp");
  }catch(e){
    return res.json({ success:false, result:"Compilation Error" });
  }

  let passed = 0;
  const failed = [];

  for(let i = 0; i < tests.length; i++){
    const t = tests[i];
    try{
      const input = t.input.join(" ");
      const out = execSync(`echo "${input}" | ./temp`) // may produce different behavior on windows
                    .toString().trim();

      if(String(out) === String(t.output)){
        passed++;
      } else {
        failed.push({ index: i+1, input: t.input, expected: t.output, actual: out });
      }
    }catch(e){
      failed.push({ index: i+1, input: t.input, expected: t.output, actual: "Runtime/Error" });
    }
  }

  res.json({
    success: failed.length === 0,
    passed,
    total: tests.length,
    failed,
    result: `Passed ${passed}/${tests.length}`
  });
});

app.listen(3000,()=>console.log("C++ Server Running"));
