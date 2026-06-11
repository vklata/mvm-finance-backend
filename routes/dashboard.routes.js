const router = require("express").Router();
const db = require("../config/db");

// overviewpage apis

router.get("/states", async (req, res) => {

  const [rows] = await db.query(`
    SELECT DISTINCT StateName
    FROM school_master
    ORDER BY StateName
  `);

  res.json(rows);

});

router.get("/branches/:state", async (req, res) => {

  const state = req.params.state;

  if (state === "All States") {

    const [rows] = await db.query(`
      SELECT SchoolId, SchoolName
      FROM school_master
      ORDER BY SchoolName
    `);

    return res.json(rows);
  }

  const [rows] = await db.query(`
    SELECT SchoolId, SchoolName
    FROM school_master
    WHERE StateName = ?
    ORDER BY SchoolName
  `,[state]);

  res.json(rows);
});

router.get("/kpi", async (req, res) => {

  const { session, state, schoolId } = req.query;

  let sql = `
    SELECT
      COUNT(DISTINCT k.SchoolId) active_branches,
      SUM(k.TotalStudents) total_students,
      ROUND(AVG(k.FeeCollection),2) fee_collection_percent,
      ROUND(AVG(k.PassRate),2) pass_rate,
      ROUND(AVG(k.AttendanceRate),2) attendance_percent,
      ROUND(AVG(k.ParentAppUsage),2) parent_app_use
    FROM overview_kpi k
    JOIN school_master s
      ON k.SchoolId = s.SchoolId
    WHERE k.AcademicYear = ?
  `;

  let params = [session];

  if (state && state !== "All States") {
    sql += ` AND s.StateName = ?`;
    params.push(state);
  }

  if (schoolId && schoolId !== "all") {
    sql += ` AND s.SchoolId = ?`;
    params.push(schoolId);
  }

  const [rows] = await db.query(sql, params);

  res.json(rows);

});

router.get("/enrollment", async (req, res) => {

  const { session, state, schoolId, compare } = req.query;

  if (compare === "true") {

if(compare === "true"){

const [rows] = await db.query(`
SELECT
  s.StateName,
  SUM(c.StudentCount) current_value,
  SUM(p.StudentCount) previous_value
FROM overview_branch_enrollment c
LEFT JOIN overview_branch_enrollment p
  ON c.SchoolId = p.SchoolId
JOIN school_master s
  ON c.SchoolId = s.SchoolId
WHERE c.AcademicYear='2026-27'
AND p.AcademicYear='2025-26'
GROUP BY s.StateName
ORDER BY s.StateName
`);

return res.json(rows);

}

    return res.json(rows);
  }

  let sql = `
    SELECT
      s.StateName,
      SUM(e.StudentCount) total_students
    FROM overview_branch_enrollment e
    JOIN school_master s
      ON e.SchoolId = s.SchoolId
    WHERE e.AcademicYear = ?
  `;

  let params = [session];

  if (state && state !== "All States") {
    sql += ` AND s.StateName=?`;
    params.push(state);
  }

  if (schoolId && schoolId !== "all") {
    sql += ` AND s.SchoolId=?`;
    params.push(schoolId);
  }

  sql += ` GROUP BY s.StateName`;

  const [rows] = await db.query(sql, params);

  res.json(rows);

});

router.get("/fee-collection", async (req, res) => {

  const { session, state, schoolId } = req.query;

  let sql = `
    SELECT
      s.StateName,
      ROUND(AVG(f.CollectionRate),2) collection_rate
    FROM overview_branch_fee_collection f
    JOIN school_master s
      ON f.SchoolId = s.SchoolId
    WHERE f.AcademicYear = ?
  `;

  let params = [session];

  if (state && state !== "All States") {
    sql += ` AND s.StateName = ?`;
    params.push(state);
  }

  if (schoolId && schoolId !== "all") {
    sql += ` AND s.SchoolId = ?`;
    params.push(schoolId);
  }

  sql += ` GROUP BY s.StateName`;

  const [rows] = await db.query(sql, params);

  res.json(rows);

});

router.get("/module-adoption", async (req, res) => {

  const { session, state, schoolId } = req.query;

  let sql = `
    SELECT
      ModuleName,
      ROUND(AVG(UsagePercent),2) adoption_percent
    FROM overview_module_adoption m
    JOIN school_master s
      ON m.SchoolId = s.SchoolId
    WHERE m.AcademicYear = ?
  `;

  let params = [session];

  if (state && state !== "All States") {
    sql += ` AND s.StateName = ?`;
    params.push(state);
  }

  if (schoolId && schoolId !== "all") {
    sql += ` AND s.SchoolId = ?`;
    params.push(schoolId);
  }

  sql += ` GROUP BY ModuleName`;

  const [rows] = await db.query(sql, params);

  res.json(rows);

});

module.exports = router;


// router.get("/fee-branches/:state",async(req,res)=>{

//  const state=req.params.state;

//  let sql=`
//  SELECT SchoolId,SchoolName
//  FROM school_master
//  `;

//  let params=[];

//  if(state!=="All States"){
//    sql+=" WHERE StateName=?";
//    params.push(state);
//  }

//  const [rows]=await db.query(sql,params);

//  res.json(rows);

// });



//fee-collection apis

router.get("/fee-kpi",async(req,res)=>{

 const {session,state,schoolId}=req.query;

 let sql=`
 SELECT
 SUM(TotalCollected) total_collected,
 SUM(Outstanding) outstanding,
 AVG(OnTimeRate) ontime_rate,
 AVG(OnlinePayment) online_payment,
 AVG(Defaulters) defaulters
 FROM fee_kpi f
 JOIN school_master s
 ON f.SchoolId=s.SchoolId
 WHERE AcademicYear=?
 `;

 let params=[session];

 if(state!=="All States"){
  sql+=" AND s.StateName=?";
  params.push(state);
 }

 if(schoolId!=="all"){
  sql+=" AND s.SchoolId=?";
  params.push(schoolId);
 }

 const [rows]=await db.query(sql,params);

 res.json(rows[0]);

});

router.get("/fee-monthly", async (req, res) => {

  const { compare, session, state, schoolId } = req.query;

  if (compare === "true") {

    const [rows] = await db.query(`
      SELECT
        c.MonthName,
        c.CollectionAmount AS amount_2027,
        p.CollectionAmount AS amount_2026
      FROM fee_monthly_collection c
      LEFT JOIN fee_monthly_collection p
        ON c.MonthName = p.MonthName
        AND p.AcademicYear='2025-26'
      WHERE c.AcademicYear='2026-27'
      ORDER BY c.Id
    `);

    return res.json(rows);
  }

  let sql = `
    SELECT
      MonthName,
      CollectionAmount
    FROM fee_monthly_collection
    WHERE AcademicYear=?
  `;

  let params = [session];

  const [rows] = await db.query(sql, params);

  res.json(rows);

});

// router.get("/fee-branches/:state", async(req,res)=>{

//  const state=req.params.state;

//  const [rows]=await db.query(`
//    SELECT SchoolId,SchoolName
//    FROM school_master
//    WHERE StateName=?
//  `,[state]);

//  res.json(rows);

// });

router.get("/fee-branches", async (req, res) => {

  try {

    const {
      session,
      state,
      schoolId
    } = req.query;

    let sql = `
      SELECT
        s.SchoolName AS BranchName,
        s.StateName,
        f.CollectionRate,
        f.Outstanding,
        f.Status
      FROM fee_branch_summary f
      JOIN school_master s
        ON f.SchoolId = s.SchoolId
      WHERE f.AcademicYear = ?
    `;

    let params = [session];

    if (state && state !== "All States") {

      sql += `
        AND s.StateName = ?
      `;

      params.push(state);
    }

    if (schoolId && schoolId !== "all") {

      sql += `
        AND s.SchoolId = ?
      `;

      params.push(schoolId);
    }

    sql += `
      ORDER BY s.SchoolName
    `;

    const [rows] =
      await db.query(sql, params);

    res.json(rows);

  }
  catch (err) {

    console.error(err);

    res.status(500).json({
      success:false,
      error:err.message
    });

  }

});

router.get("/fee-quarterly", async (req, res) => {

  const { session, state, schoolId, compare } = req.query;

  if (compare === "true") {

    let sql = `
      SELECT
        c.QuarterName,
        c.CollectionAmount AS current_value,
        p.CollectionAmount AS previous_value
      FROM fee_quarterly_collection c
      LEFT JOIN fee_quarterly_collection p
        ON c.QuarterName = p.QuarterName
        AND p.AcademicYear = '2025-26'
      WHERE c.AcademicYear = '2026-27'
    `;

    let params = [];

    if (schoolId && schoolId !== "all") {
      sql += ` AND c.SchoolId = ?`;
      params.push(schoolId);
    }

    sql += ` ORDER BY c.Id`;

    const [rows] = await db.query(sql, params);

    return res.json(rows);
  }

  let sql = `
    SELECT
      QuarterName,
      SUM(CollectionAmount) AS CollectionAmount
    FROM fee_quarterly_collection
    WHERE AcademicYear = ?
  `;

  let params = [session];

  if (schoolId && schoolId !== "all") {
    sql += ` AND SchoolId = ?`;
    params.push(schoolId);
  }

  sql += `
    GROUP BY QuarterName
    ORDER BY MIN(Id)
  `;

  const [rows] = await db.query(sql, params);

  res.json(rows);

});

router.get("/fee-payment-mode", async (req, res) => {

  try {

    const { session, state, schoolId } = req.query;

    let sql = `
      SELECT
        f.ModeName AS mode_name,
        AVG(f.Percentage) AS percentage
      FROM fee_payment_mode f
      JOIN school_master s
        ON f.SchoolId = s.SchoolId
      WHERE f.AcademicYear = ?
    `;

    let params = [session];

    if (state && state !== "All States") {
      sql += ` AND s.StateName = ?`;
      params.push(state);
    }

    if (schoolId && schoolId !== "all") {
      sql += ` AND f.SchoolId = ?`;
      params.push(schoolId);
    }

    sql += `
      GROUP BY f.ModeName
      ORDER BY FIELD(
        f.ModeName,
        'Online',
        'Cash',
        'Cheque/DD'
      )
    `;

    const [rows] = await db.query(sql, params);

    console.log(rows);

    res.json(rows);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      success: false,
      error: err.message
    });

  }

});

router.get("/fee-outstanding", async (req, res) => {

  try {

    const { session, state, schoolId, compare } = req.query;

    if (compare === "true") {

      let sql = `
        SELECT
          c.MonthName,
          c.PendingAmount AS current_value,
          p.PendingAmount AS previous_value
        FROM fee_outstanding_aging  c
        LEFT JOIN fee_outstanding_aging  p
          ON c.MonthName = p.MonthName
          AND p.AcademicYear = '2025-26'
        JOIN school_master s
          ON c.SchoolId = s.SchoolId
        WHERE c.AcademicYear = '2026-27'
      `;

      let params = [];

      if (state && state !== "All States") {
        sql += ` AND s.StateName = ?`;
        params.push(state);
      }

      if (schoolId && schoolId !== "all") {
        sql += ` AND c.SchoolId = ?`;
        params.push(schoolId);
      }

      sql += `
        ORDER BY FIELD(
          c.MonthName,
          'Apr','May','Jun','Jul',
          'Aug','Sep','Oct','Nov',
          'Dec','Jan','Feb','Mar'
        )
      `;

      const [rows] = await db.query(sql, params);

      return res.json(rows);
    }

    let sql = `
      SELECT
        f.MonthName,
        SUM(f.PendingAmount) AS PendingAmount
      FROM fee_outstanding_aging  f
      JOIN school_master s
        ON f.SchoolId = s.SchoolId
      WHERE f.AcademicYear = ?
    `;

    let params = [session];

    if (state && state !== "All States") {
      sql += ` AND s.StateName = ?`;
      params.push(state);
    }

    if (schoolId && schoolId !== "all") {
      sql += ` AND f.SchoolId = ?`;
      params.push(schoolId);
    }

    sql += `
      GROUP BY f.MonthName
      ORDER BY FIELD(
        f.MonthName,
        'Apr','May','Jun','Jul',
        'Aug','Sep','Oct','Nov',
        'Dec','Jan','Feb','Mar'
      )
    `;

    const [rows] = await db.query(sql, params);

    res.json(rows);

  } catch (err) {

    console.error(err);

    res.status(500).json({
      success: false,
      error: err.message
    });

  }

});



//exam apis
router.get("/exam-kpi", async (req,res)=>{

  try{

    const { session,state,schoolId } = req.query;

    let sql = `
      SELECT
        AVG(k.OverallPass) AS overall_pass,
        AVG(k.Distinctions) AS distinctions,
        AVG(k.AvgScore) AS avg_score,
        AVG(k.Failures) AS failures,
        AVG(k.Toppers) AS toppers
      FROM exam_kpis k
      JOIN school_master s
        ON k.SchoolId = s.SchoolId
      WHERE k.AcademicYear = ?
    `;

    let params = [session];

    if(state && state !== "All States"){
      sql += ` AND s.StateName = ?`;
      params.push(state);
    }

    if(schoolId && schoolId !== "all"){
      sql += ` AND k.SchoolId = ?`;
      params.push(schoolId);
    }

    const [rows] = await db.query(sql, params);

    res.json(rows[0]);

  }catch(err){

    console.log(err);

    res.status(500).json({
      success:false,
      error:err.message
    });

  }

});

router.get("/exam-subject-scores", async (req,res)=>{

 try{

  const { session,state,schoolId,compare } = req.query;

  let where = "";
  let params = [];

  if(state && state !== "All States"){
    where += " AND s.StateName=?";
    params.push(state);
  }

  if(schoolId && schoolId !== "all"){
    where += " AND e.SchoolId=?";
    params.push(schoolId);
  }

  if(compare === "true"){

    const [rows] = await db.query(`
      SELECT
        e.SubjectName,

        AVG(CASE
            WHEN e.AcademicYear='2026-27'
            THEN e.AverageScore
        END) score_2027,

        AVG(CASE
            WHEN e.AcademicYear='2025-26'
            THEN e.AverageScore
        END) score_2026

      FROM exam_subject_scores e
      JOIN school_master s
      ON e.SchoolId=s.SchoolId

      WHERE 1=1
      ${where}

      GROUP BY e.SubjectName
      ORDER BY e.SubjectName
    `,params);

    return res.json(rows);
  }

  const [rows] = await db.query(`
      SELECT
        e.SubjectName,
        AVG(e.AverageScore) score

      FROM exam_subject_scores e
      JOIN school_master s
      ON e.SchoolId=s.SchoolId

      WHERE e.AcademicYear=?
      ${where}

      GROUP BY e.SubjectName
      ORDER BY e.SubjectName
  `,[session,...params]);

  res.json(rows);

 }catch(err){
   console.log(err);
   res.status(500).json(err);
 }

});


router.get("/exam-grade-distribution", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM exam_grade_distribution"
    );

    res.json(rows);
  } catch (err) {
    console.log(err);
    res.status(500).json(err);
  }
});

router.get("/exam-class-passrate", async (req,res)=>{

 try{

  const {
    session,
    state,
    schoolId,
    compare
  } = req.query;

  let sql = `
    SELECT
      e.ClassName
  `;

  if(compare === "true"){

    sql += `
      ,
      AVG(
        CASE
          WHEN e.AcademicYear='2026-27'
          THEN e.PassRate
        END
      ) AS passrate_2027,

      AVG(
        CASE
          WHEN e.AcademicYear='2025-26'
          THEN e.PassRate
        END
      ) AS passrate_2026
    `;

  }else{

    sql += `
      ,
      AVG(e.PassRate) AS passrate
    `;
  }

  sql += `
    FROM exam_class_passrate e
    JOIN school_master s
      ON e.SchoolId=s.SchoolId
    WHERE 1=1
  `;

  let params=[];

  if(compare !== "true"){
    sql += ` AND e.AcademicYear=?`;
    params.push(session);
  }

  if(state && state !== "All States"){
    sql += ` AND s.StateName=?`;
    params.push(state);
  }

  if(schoolId && schoolId !== "all"){
    sql += ` AND e.SchoolId=?`;
    params.push(schoolId);
  }

  sql += `
    GROUP BY e.ClassName
    ORDER BY e.ClassName
  `;

  const [rows] = await db.query(sql,params);

  res.json(rows);

 }catch(err){

  console.log(err);
  res.status(500).json(err);

 }

});

router.get("/exam-term-trend", async (req,res)=>{

 try{

  const {
    session,
    state,
    schoolId,
    compare
  } = req.query;

  let sql = `
    SELECT
      e.ExamTerm
  `;

  if(compare === "true"){

    sql += `
      ,
      AVG(
        CASE
        WHEN e.AcademicYear='2026-27'
        THEN e.AverageScore
        END
      ) score_2027,

      AVG(
        CASE
        WHEN e.AcademicYear='2025-26'
        THEN e.AverageScore
        END
      ) score_2026
    `;

  }else{

    sql += `
      ,
      AVG(e.AverageScore) score
    `;
  }

  sql += `
    FROM exam_term_trend e
    JOIN school_master s
      ON e.SchoolId=s.SchoolId
    WHERE 1=1
  `;

  let params=[];

  if(compare !== "true"){

    sql += `
      AND e.AcademicYear=?
    `;
    params.push(session);
  }

  if(state && state!=="All States"){

    sql += `
      AND s.StateName=?
    `;
    params.push(state);
  }

  if(schoolId && schoolId!=="all"){

    sql += `
      AND e.SchoolId=?
    `;
    params.push(schoolId);
  }

  sql += `
    GROUP BY e.ExamTerm
    ORDER BY FIELD(
      e.ExamTerm,
      'Unit Test 1',
      'Unit Test 2',
      'Half Yearly',
      'Unit Test 3',
      'Annual'
    )
  `;

  const [rows]=await db.query(sql,params);

  res.json(rows);

 }catch(err){

  console.log(err);
  res.status(500).json(err);

 }

});


//attendance apis
router.get("/attendance-kpi", async (req,res)=>{

 try{

  const { session, state, schoolId } = req.query;

  let sql = `
    SELECT
      ROUND(AVG(a.AvgAttendance),2) AS avg_attendance,
      MAX(a.BestBranchPercent) AS best_branch_percent,
      SUM(a.Below80Count) AS below_80_count,
      SUM(a.ChronicAbsent) AS chronic_absent,
      MAX(a.AvgAttendanceTrend) AS avg_attendance_trend,
      MAX(a.Below80Trend) AS below_80_trend,
      MAX(a.ChronicAbsentTrend) AS chronic_absent_trend,

      (
        SELECT s2.SchoolName
        FROM attendance_kpis a2
        JOIN school_master s2
          ON a2.SchoolId = s2.SchoolId
        WHERE a2.AcademicYear='2026-27'
        ORDER BY a2.BestBranchPercent DESC
        LIMIT 1
      ) AS best_branch

    FROM attendance_kpis a
    JOIN school_master s
      ON a.SchoolId = s.SchoolId

    WHERE a.AcademicYear = ?
  `;

  let params = [session];

  if(state && state !== "All States"){
    sql += ` AND s.StateName = ?`;
    params.push(state);
  }

  if(schoolId && schoolId !== "all"){
    sql += ` AND a.SchoolId = ?`;
    params.push(schoolId);
  }

  console.log(sql);
  console.log(params);

  const [rows] = await db.query(sql, params);

  res.json(rows[0]);

 }catch(err){

  console.log(err);

  res.status(500).json(err);

 }

});

router.get("/attendance-monthly-trend", async (req,res)=>{

 try{

  const { session,state,schoolId,compare } = req.query;

  let where = "";
  let params = [];

  if(state && state !== "All States"){
    where += " AND s.StateName=?";
    params.push(state);
  }

  if(schoolId && schoolId !== "all"){
    where += " AND a.SchoolId=?";
    params.push(schoolId);
  }

  if(compare === "true"){

    const sql = `
      SELECT
        a.MonthName,

        ROUND(
          AVG(
            CASE
            WHEN a.AcademicYear='2026-27'
            THEN a.AttendancePercent
            END
          ),2
        ) attendance_2027,

        ROUND(
          AVG(
            CASE
            WHEN a.AcademicYear='2025-26'
            THEN a.AttendancePercent
            END
          ),2
        ) attendance_2026,

        MAX(a.TargetPercent) target_percent

      FROM attendance_monthly_trend a
      JOIN school_master s
      ON a.SchoolId=s.SchoolId

      WHERE a.AcademicYear IN ('2025-26','2026-27')
      ${where}

      GROUP BY a.MonthName

      ORDER BY FIELD(
       a.MonthName,
       'Apr','May','Jun','Jul',
       'Aug','Sep','Oct','Nov',
       'Dec','Jan','Feb','Mar'
      )
    `;

    const [rows] = await db.query(sql,params);

    return res.json(rows);
  }

  const sql = `
    SELECT
      a.MonthName,

      ROUND(
        AVG(a.AttendancePercent),
        2
      ) attendance_current,

      MAX(a.TargetPercent)
      target_percent

    FROM attendance_monthly_trend a

    JOIN school_master s
    ON a.SchoolId=s.SchoolId

    WHERE a.AcademicYear=?
    ${where}

    GROUP BY a.MonthName

    ORDER BY FIELD(
      a.MonthName,
      'Apr','May','Jun','Jul',
      'Aug','Sep','Oct','Nov',
      'Dec','Jan','Feb','Mar'
    )
  `;

  const [rows] =
  await db.query(sql,[session,...params]);

  res.json(rows);

 }catch(err){

  console.log(err);

  res.status(500).json(err);

 }

});

router.get("/attendance-daywise", async (req,res)=>{

 try{

  const { session,state,schoolId } = req.query;

  let where = "";
  let params = [session];

  if(state && state !== "All States"){
    where += " AND s.StateName=?";
    params.push(state);
  }

  if(schoolId && schoolId !== "all"){
    where += " AND a.SchoolId=?";
    params.push(schoolId);
  }

  const sql = `
    SELECT
      a.DayName AS day_name,

      ROUND(
        AVG(a.AttendancePercent),
        2
      ) attendance_percent

    FROM attendance_daywise a

    JOIN school_master s
    ON a.SchoolId=s.SchoolId

    WHERE a.AcademicYear=?
    ${where}

    GROUP BY a.DayName

    ORDER BY FIELD(
      a.DayName,
      'Mon','Tue','Wed',
      'Thu','Fri','Sat'
    )
  `;

  const [rows] =
  await db.query(sql,params);

  res.json(rows);

 }catch(err){

  console.log(err);
  res.status(500).json(err);

 }

});

router.get("/attendance-bands", async (req,res)=>{

 try{

  const { session,state,schoolId } = req.query;

  let where = "";
  let params = [session];

  if(state && state !== "All States"){
    where += " AND s.StateName=?";
    params.push(state);
  }

  if(schoolId && schoolId !== "all"){
    where += " AND a.SchoolId=?";
    params.push(schoolId);
  }

  const sql = `
    SELECT
      a.BandName AS band_name,
      ROUND(AVG(a.StudentPercent),2) AS student_percent

    FROM attendance_bands a

    JOIN school_master s
      ON a.SchoolId=s.SchoolId

    WHERE a.AcademicYear=?
    ${where}

    GROUP BY a.BandName
  `;

  console.log(sql);
  console.log(params);

  const [rows] = await db.query(sql,params);

  res.json(rows);

 }catch(err){

  console.log(err);
  res.status(500).json(err);

 }

});


//budget apis
router.get("/budget-kpis", async (req, res) => {

  try {

    const { session, state, schoolId } = req.query;

    let where = ` WHERE b.AcademicYear = ? `;
    let params = [];

    if (state && state !== "All States") {
      where += ` AND s.StateName = ? `;
      params.push(state);
    }

    if (schoolId && schoolId !== "all") {
      where += ` AND b.SchoolId = ? `;
      params.push(schoolId);
    }

    const sql = `

      SELECT

        ROUND(SUM(b.TotalIncome), 2) AS total_income,

        ROUND(SUM(b.TotalExpense), 2) AS total_expense,

        ROUND(SUM(b.NetSurplus), 2) AS net_surplus,

        ROUND(AVG(b.BudgetUtilization), 1) AS budget_utilization,

        MAX(b.IncomeTrend) AS income_trend,

        MAX(b.ExpenseTrend) AS expense_trend,

        MAX(b.SurplusTrend) AS surplus_trend,

        MAX(b.UtilizationTrend) AS utilization_trend,

        ROUND(
          (
            SUM(b.TotalIncome) /
            (
              SELECT SUM(TotalIncome)
              FROM budget_kpis
              WHERE AcademicYear = ?
            )
          ) * 100
        ,1) AS income_progress,

        ROUND(
          (
            SUM(b.TotalExpense) /
            (
              SELECT SUM(TotalExpense)
              FROM budget_kpis
              WHERE AcademicYear = ?
            )
          ) * 100
        ,1) AS expense_progress,

        ROUND(
          (
            SUM(b.NetSurplus) /
            (
              SELECT SUM(NetSurplus)
              FROM budget_kpis
              WHERE AcademicYear = ?
            )
          ) * 100
        ,1) AS surplus_progress,

        ROUND(AVG(b.BudgetUtilization),1) AS utilization_progress

      FROM budget_kpis b

      JOIN school_master s
        ON b.SchoolId = s.SchoolId

      ${where}

    `;

    const [rows] = await db.query(
      sql,
      [
        session,
        session,
        session,
        session,
        ...params
      ]
    );

    res.json(rows[0]);

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      error: err.message
    });

  }

});


router.get("/budget-monthly-trend", async (req,res)=>{

 const {session,state,schoolId,compare} = req.query;

 let where = "";
 let params = [];

 if(state && state !== "All States"){
   where += " AND sm.StateName=? ";
   params.push(state);
 }

 if(schoolId && schoolId !== "all"){
   where += " AND b.SchoolId=? ";
   params.push(schoolId);
 }

 const sql = `
 SELECT

 MonthName,

 ROUND(AVG(
 CASE WHEN AcademicYear='2026-27'
 THEN IncomeAmount END
 ),2) income_2027,

 ROUND(AVG(
 CASE WHEN AcademicYear='2026-27'
 THEN ExpenseAmount END
 ),2) expense_2027,

 ROUND(AVG(
 CASE WHEN AcademicYear='2025-26'
 THEN IncomeAmount END
 ),2) income_2026,

 ROUND(AVG(
 CASE WHEN AcademicYear='2025-26'
 THEN ExpenseAmount END
 ),2) expense_2026

 FROM budget_monthly_trend b

 JOIN school_master sm
 ON b.SchoolId=sm.SchoolId

 WHERE 1=1
 ${where}

 GROUP BY MonthName

 ORDER BY FIELD(
 MonthName,
 'Apr','May','Jun','Jul','Aug','Sep',
 'Oct','Nov','Dec','Jan','Feb','Mar'
 )
 `;

 const [rows] = await db.query(sql,params);

 res.json(rows);

});

router.get("/budget-income-breakdown", async (req,res)=>{

 try{

  const { session,state,schoolId } = req.query;

  let where = `
    WHERE b.AcademicYear=?
  `;

  let params = [session];

  if(state && state !== "All States"){
    where += ` AND s.StateName=?`;
    params.push(state);
  }

  if(schoolId && schoolId !== "all"){
    where += ` AND b.SchoolId=?`;
    params.push(schoolId);
  }

  const sql = `
    SELECT

      b.IncomeHead AS income_head,

      ROUND(
        AVG(b.Percentage),
        2
      ) AS percentage

    FROM budget_income_breakdown b

    JOIN school_master s
      ON b.SchoolId=s.SchoolId

    ${where}

    GROUP BY b.IncomeHead

    ORDER BY percentage DESC
  `;

  const [rows] = await db.query(
    sql,
    params
  );

  res.json(rows);

 }
 catch(err){

  console.log(err);

  res.status(500).json({
    success:false,
    error:err.message
  });

 }

});

router.get("/budget-expense-breakdown", async (req,res)=>{

 try{

  const { session,state,schoolId } = req.query;

  let where = `
    WHERE b.AcademicYear = ?
  `;

  let params = [session];

  if(state && state !== "All States"){
    where += ` AND s.StateName = ? `;
    params.push(state);
  }

  if(schoolId && schoolId !== "all"){
    where += ` AND b.SchoolId = ? `;
    params.push(schoolId);
  }

  const sql = `

    SELECT

      b.ExpenseHead AS expense_head,

      ROUND(
        AVG(b.Percentage),
        2
      ) AS percentage

    FROM budget_expense_breakdown b

    JOIN school_master s
      ON b.SchoolId = s.SchoolId

    ${where}

    GROUP BY b.ExpenseHead

    ORDER BY b.ExpenseHead

  `;

  const [rows] = await db.query(sql,params);

  res.json(rows);

 }
 catch(err){

  console.log(err);

  res.status(500).json({
    success:false,
    error:err.message
  });

 }

});

router.get("/budget-tracking-detail", async (req, res) => {

  try {

    const { session, state, schoolId } = req.query;

    let where = " WHERE b.AcademicYear = ? ";
    let params = [session];

    if (state && state !== "All States") {
      where += " AND s.StateName = ? ";
      params.push(state);
    }

    if (schoolId && schoolId !== "all") {
      where += " AND b.SchoolId = ? ";
      params.push(schoolId);
    }

    const sql = `
      SELECT

        b.HeadName AS head_name,

        ROUND(SUM(b.BudgetAmount),2) AS budget_amount,

        ROUND(SUM(b.ActualAmount),2) AS actual_amount,

        ROUND(SUM(b.VarianceAmount),2) AS variance_amount,

        ROUND(
          (
            SUM(b.ActualAmount) /
            NULLIF(SUM(b.BudgetAmount),0)
          ) * 100
        ,0) AS used_percent,

        CASE
          WHEN ROUND(
            (
              SUM(b.ActualAmount) /
              NULLIF(SUM(b.BudgetAmount),0)
            ) * 100
          ,0) >= 95
          THEN 'On Watch'

          WHEN ROUND(
            (
              SUM(b.ActualAmount) /
              NULLIF(SUM(b.BudgetAmount),0)
            ) * 100
          ,0) >= 80
          THEN 'On Track'

          ELSE 'Needs Attention'
        END AS status_name,

        CASE
          WHEN ROUND(
            (
              SUM(b.ActualAmount) /
              NULLIF(SUM(b.BudgetAmount),0)
            ) * 100
          ,0) >= 95
          THEN 'warning'

          WHEN ROUND(
            (
              SUM(b.ActualAmount) /
              NULLIF(SUM(b.BudgetAmount),0)
            ) * 100
          ,0) >= 80
          THEN 'success'

          ELSE 'danger'
        END AS status_class,

        MAX(b.BarClass) AS bar_class

      FROM budget_tracking_detail b

      INNER JOIN school_master s
        ON b.SchoolId = s.SchoolId

      ${where}

      GROUP BY b.HeadName

      ORDER BY FIELD(
        b.HeadName,
        'Salaries & Staff',
        'Infrastructure & Maintenance',
        'Academic Resources',
        'Technology & ERP',
        'Student Welfare',
        'Administration',
        'Marketing & Events',
        'Contingency'
      )
    `;

    const [rows] = await db.query(sql, params);

    res.json(rows);

  }
  catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      error: err.message
    });

  }

});

router.get("/budget-expense-trend", async (req,res)=>{

try{

const { session,state,schoolId,compare } = req.query;

let where = "";
let params = [];

if(state && state !== "All States"){
  where += " AND sm.StateName=? ";
  params.push(state);
}

if(schoolId && schoolId !== "all"){
  where += " AND b.SchoolId=? ";
  params.push(schoolId);
}

const sql = `
SELECT

MonthName,

ROUND(AVG(
CASE WHEN AcademicYear='2025-26'
THEN Salaries END
),2) salaries_2025,

ROUND(AVG(
CASE WHEN AcademicYear='2026-27'
THEN Salaries END
),2) salaries_2026,

ROUND(AVG(
CASE WHEN AcademicYear='2025-26'
THEN Infrastructure END
),2) infra_2025,

ROUND(AVG(
CASE WHEN AcademicYear='2026-27'
THEN Infrastructure END
),2) infra_2026,

ROUND(AVG(
CASE WHEN AcademicYear='2025-26'
THEN Operations END
),2) operations_2025,

ROUND(AVG(
CASE WHEN AcademicYear='2026-27'
THEN Operations END
),2) operations_2026,

ROUND(AVG(
CASE WHEN AcademicYear='2025-26'
THEN Technology END
),2) tech_2025,

ROUND(AVG(
CASE WHEN AcademicYear='2026-27'
THEN Technology END
),2) tech_2026,

ROUND(AVG(
CASE WHEN AcademicYear='2025-26'
THEN OtherExpense END
),2) other_2025,

ROUND(AVG(
CASE WHEN AcademicYear='2026-27'
THEN OtherExpense END
),2) other_2026

FROM budget_expense_trend b

JOIN school_master sm
ON b.SchoolId=sm.SchoolId

WHERE 1=1
${where}

GROUP BY MonthName

ORDER BY FIELD(
MonthName,
'Apr','May','Jun','Jul',
'Aug','Sep','Oct','Nov',
'Dec','Jan','Feb','Mar'
)
`;

const [rows] = await db.query(sql,params);

res.json(rows);

}
catch(err){

res.status(500).json({
success:false,
error:err.message
});

}

});

// router.get("/attendance-kpis", async (req, res) => {
//   const [rows] = await db.query("SELECT * FROM attendance_kpis LIMIT 1");
//   res.json(rows[0]);
// });

// router.get("/attendance-monthly-trend", async (req, res) => {
//   const [rows] = await db.query("SELECT * FROM attendance_monthly_trend");
//   res.json(rows);
// });

// router.get("/attendance-daywise", async (req, res) => {
//   const [rows] = await db.query("SELECT * FROM attendance_daywise");
//   res.json(rows);
// });

// router.get("/attendance-bands", async (req, res) => {
//   const [rows] = await db.query("SELECT * FROM attendance_bands");
//   res.json(rows);
// });

// router.get("/attendance-branches", async (req, res) => {
//   const [rows] = await db.query("SELECT * FROM attendance_branch_summary");
//   res.json(rows);
// });

// router.get("/budget-kpis", async (req, res) => {
//   const [rows] = await db.query(
//     "SELECT * FROM budget_kpis LIMIT 1"
//   );
//   res.json(rows[0]);
// });

// router.get("/budget-monthly-trend", async (req, res) => {
//   const [rows] = await db.query(
//     "SELECT * FROM budget_monthly_trend"
//   );
//   res.json(rows);
// });

// router.get("/budget-income-breakdown", async (req, res) => {
//   const [rows] = await db.query(
//     "SELECT * FROM budget_income_breakdown"
//   );
//   res.json(rows);
// });

// router.get("/budget-expense-breakdown", async (req, res) => {
//   const [rows] = await db.query(
//     "SELECT * FROM budget_expense_breakdown"
//   );
//   res.json(rows);
// });

// router.get("/budget-expense-trend", async (req, res) => {
//   const [rows] = await db.query(
//     "SELECT * FROM budget_expense_trend"
//   );
//   res.json(rows);
// });

// router.get("/budget-tracking-detail", async (req, res) => {
//   const [rows] = await db.query(
//     "SELECT * FROM budget_tracking_detail"
//   );
//   res.json(rows);
// });


router.get("/c-branch-directory", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        id,
        branch_name,
        state_name,
        students,
        fee_2027,
        fee_2026,
        pass_rate,
        attendance_rate,
        status,
        status_class
      FROM c_branch_directory
      ORDER BY state_name, branch_name
    `);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Failed to load branch directory"
    });
  }
});

module.exports = router;