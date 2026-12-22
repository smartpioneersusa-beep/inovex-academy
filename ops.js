/* INOVEX Academy — course workflow v2 (Dec 2026): pipeline board, quotation, Daftara invoice + receipt, open course,
   trainee import, feedback form before the assessment, management feedback form, trainers, roles, audit log.
   Loaded before app.js; uses window.IA_CORE (set by app.js) at call time. */
(function () {
  'use strict';
  /* ---------------------------------------------------------------- text */
  const TX = {
    en: {
      ta_title: 'INOVEX Academy — Trainer Assessment', ta_sub: 'PC-101 Powder Coating · for trainer applicants', ta_intro: 'This assessment is part of your application to become an INOVEX Academy trainer. Fill in your details and upload your CV; we will email you a 6-digit code to start.',
      ta_rules: 'Rules', ta_r1: 'One attempt only, timed: 60 minutes from when you press Start.', ta_r2: 'Part A: 32 PC-101 questions (pass mark 28). Part B: 8 trainer scenarios (pass mark 6). Part C: 3 written answers, marked by our team.', ta_r3: 'Your answers are saved as you go. When the time ends, the test is sent automatically.', ta_r4: 'Work on your own and do not share the questions.',
      ta_name: 'Full name', ta_mobile: 'Mobile (WhatsApp)', ta_cv: 'CV (PDF, Word or image, max 5 MB)', ta_send: 'Send me the code', ta_codeSent: 'We sent a 6-digit code to {e}. Enter it below.', ta_verify: 'Confirm', ta_ready: 'Ready to start?', ta_readyD: 'The 60-minute timer starts when you press Start and does not stop if you close the page.', ta_start: 'Start the test', ta_continue: 'Continue the test',
      ta_partA: 'Part A · PC-101 questions', ta_partB: 'Part B · Trainer scenarios', ta_partC: 'Part C · Written answers', ta_left: 'Time left', ta_answered: '{n} of {t} answered', ta_submit: 'Submit the test', ta_confirm: 'Submit now? {n} question(s) are not answered. You cannot change your answers after submitting.', ta_confirm0: 'Submit now? You cannot change your answers after submitting.', ta_writeHint: 'Write in English or Arabic. A clear, practical answer is better than a long one.',
      ta_done: 'Thank you, {n}', ta_doneD: 'Your assessment was received. Our team will review your written answers and CV and contact you.', ta_passed: 'Passed', ta_notPassed: 'Not passed', ta_scoreA: 'PC-101 questions', ta_scoreB: 'Trainer scenarios', ta_total: 'Total', ta_timeUp: 'Time is up — your answers were sent.', ta_saved: 'Saved', ta_resumeHint: 'Already started? Enter the same email and press Send me the code to continue (no CV needed).',
      tapp_edit: 'Edit', tapp_editT: 'Edit applicant', tapp_resend: 'Resend code', tapp_resent: 'A new code was sent to {e}.', tapp_sendRes: 'Send result', tapp_sendResT: 'Email the result to the applicant', tapp_resSent: 'Result emailed to {e}.', tapp_withWritten: 'Include the written-answers mark', tapp_withDecision: 'Include the decision (shortlisted / interview / accepted / not selected)', tapp_msg: 'Message to add (optional)', tapp_resLang: 'Email language', tapp_resendCode: 'Send a new code to the new email', tapp_delQ: 'Delete the application of {n}? This removes the answers too. Give a reason.', e_email_taken: 'Another application already uses this email.', e_tapp_not_done: 'The applicant has not submitted the test yet.', tapps: 'Trainer applicants', tapp_link: 'Applicant link', tapp_copy: 'Copy link', tapp_copied: 'Link copied', tapp_none: 'No applicants yet.', tapp_written: 'Written', tapp_decision: 'Decision', tapp_cv: 'CV', tapp_open: 'Open', tapp_status_code_sent: 'Code sent', tapp_status_verified: 'Verified', tapp_status_started: 'In progress', tapp_status_submitted: 'To review', tapp_status_reviewed: 'Reviewed',
      tapp_dec_: '—', tapp_dec_shortlisted: 'Shortlisted', tapp_dec_interview: 'Interview', tapp_dec_hired: 'Hired', tapp_dec_rejected: 'Rejected', tapp_notes: 'Notes', tapp_saveReview: 'Save review', tapp_byModule: 'PC-101 by module', tapp_answers: 'Answers', tapp_yourAns: 'Answer', tapp_correctAns: 'Correct', tapp_reset: 'Allow a new attempt', tapp_resetQ: 'Clear this applicant\'s answers so they can take the test again? Give a reason.', tapp_delete: 'Delete', tapp_deleteQ: 'Delete this applicant and their answers? Give a reason.', tapp_back: 'All applicants', tapp_scoreOf: 'score /{m}',
      e_tapp_done: 'This email has already completed the trainer assessment.', e_tapp_invalid: 'This test link is not valid any more. Start again from the applicant page.', e_cv_type: 'Upload the CV as PDF, Word or an image.', e_cv_big: 'The CV is too big (max 5 MB).', e_time_over: 'Time is over.', e_code_wait: 'Please wait a minute before asking for a new code.', e_tapp_none: 'No application found for this email. Fill in the form first.', ta_resend: 'Resend code', ta_resendIn: 'Resend code in {s}s', ta_resent: 'A new code was sent to {e}.', ta_changeEmail: 'Wrong email? Change it',
      st_name: 'Name', st_title: 'Job title', st_phone: 'Mobile', st_courses: 'Courses (trainers)', st_coursesD: 'Trainer: tick the courses this person is responsible for (all training groups, now and later).', st_invite: 'Email a confirmation code so the person creates their own password', st_edit: 'Edit', st_editT: 'Edit staff member', st_resend: 'Send sign-in email', st_pw: 'Password set', st_code: 'Signs in with an email code', st_nopw: 'Waiting for password', st_invited: 'Code sent {d}', st_sent: 'Sign-in email sent to {e}.', st_last: 'Last sign-in', e_trainer_course: 'Choose at least one course for a trainer.', st_emailFixed: 'The email can\'t be changed. To use another email, remove this person and add the new email.',
      ss_title: 'Create your password', ss_sub: 'Enter the 6-digit code from the invitation email and choose a password. Next time, sign in with your email and this password.', ss_btn: 'Confirm and sign in', ss_link: 'Trainer or staff? First time here — create your password',
      salesT: 'Sales Reports link', salesRfq: 'Sales RFQ no.', salesEng: 'Sales engineer', salesSynced: 'Last synced', salesSync: 'Sync with Sales now',
      salesD: 'Sales numbers are official: the quotation number comes from Sales Reports. PO, Daftara invoice and receipt numbers are copied both ways; the WMS movement is posted from the Sales invoice.',
      salesNew: 'Choose the sales engineer who sold this training. A deal is created in Sales Reports for this company and counts in that engineer\'s targets.', salesCreate: 'Create the Sales deal',
      salesQuote: 'Linked to Sales Reports: the quotation number is the Sales quotation code.', salesOn: 'Linked · {n} sales engineers · last sync {d}', salesOff: 'Not linked (Sales Reports database not found).', salesDone: 'Sync: {x}',
      e_sales_customer_taken: 'This company belongs to another engineer in Sales Reports: {n}. Choose that engineer, or ask an admin to transfer the customer in Sales Reports.', e_sales_off: 'Sales Reports is not linked.', e_sales_linked: 'Already linked to Sales deal {n}.', e_sales_table_missing: 'Sales Reports table missing: {n}',
      pipelineTab: 'Pipeline', auditTab: 'Audit log', trainerNav: 'My courses (trainer)', rolesT: 'People and roles', role: 'Role', r_admin: 'Admin', r_portal: 'Portal manager', r_trainer: 'Trainer', r_none: 'No role',
      rolesD: 'Admins manage everything, including people and settings. Portal managers run requests, courses, trainees and certificates. Trainers see only the courses assigned to them (any email address).',
      addPerson: 'Add person', assignCourses: 'Assign courses', groupsN: '{n} training groups', assignD: 'Tick the courses this trainer is responsible for. The trainer sees every training group of these courses, now and in future, and nothing else.', onlyAdmins: 'Only admins can change roles.', groupsOf: 'Courses',
      st_rfq: 'Request', st_registered: 'Registered', st_quoted: 'Quotation', st_po: 'PO', st_invoiced: 'Invoice', st_paid: 'Paid', st_open: 'Course open', st_completed: 'Completed',
      newReq: 'New request', daysIn: 'days', noCards: 'Nothing here',
      q_title: 'Quotation', q_no: 'Quotation no.', q_items: 'Items', q_desc: 'Description', q_descAr: 'Description (Arabic)', q_qty: 'Qty', q_price: 'Unit price (SAR)', q_lineTotal: 'Total',
      q_addLine: 'Add line', q_discount: 'Discount (SAR)', q_vat: 'VAT %', q_valid: 'Valid (days)', q_attn: 'Attention', q_notes: 'Notes / terms', q_notesAr: 'Notes / terms (Arabic)',
      q_sub: 'Subtotal', q_net: 'Net', q_total: 'Total (SAR)', q_preview: 'Preview PDF', q_save: 'Save quotation', q_send: 'Save and email to the customer', q_sentTo: 'Emailed to', q_validUntil: 'Valid until',
      q_to: 'To', q_from: 'From', q_bank: 'Bank', q_def: 'Powder coating training — PC-101 (per trainee)',
      po_t: 'Purchase order (from the customer)', inv_t: 'Invoice — issued in Daftara', rc_t: 'Payment receipt — issued in Daftara', rc_no: 'Receipt no.', rc_date: 'Receipt date', rc_amount: 'Amount (SAR)',
      inv_no: 'Daftara invoice no.', file: 'File (PDF)', viewFile: 'View file', open_t: 'Open the course', open_D: 'Entering the receipt number unlocks this step. Opening creates the course, the access codes and emails them to the company manager.',
      startDate: 'First training day', lastDay: 'Last training day', codeMode: 'Access codes', cm_shared: 'One code for all seats (sent to the manager)', cm_perSeat: 'One code per seat',
      audience: 'Course material visible to', au_all: 'Everyone (trainees and management)', au_trainees: 'Trainees only', au_management: 'Management only',
      trainersF: 'Trainer emails (comma separated)', trainerName: 'Trainer name (on the schedule)', dayStart: 'Daily start (optional)', dayEnd: 'Daily end (optional)', notifyMgr: 'Email the codes to the company manager',
      openBtn: 'Open the course', opened: 'Course opened', windows: 'Assessment {a} → {b} · online access until {c} · management form {d}',
      regT: 'Company registration', regEdit: 'Register / edit company', reqT: 'Request', editData: 'Edit data', reasonF: 'Reason for the change', classic: 'Classic view',
      flowT: 'Course plan', assessWin: 'Assessment window', accessUntil: 'Online access until', mgmtDay: 'Management form', codesT: 'Access codes', copied: 'Copied',
      sentFlags: 'Emails sent', fl_open: 'Assessment open', fl_remind: 'Reminder', fl_results: 'Results', fl_mgmt: 'Management form',
      editPlan: 'Edit dates / audience / trainers', sendResults: 'Send results to the manager', sendDetailed: 'Send detailed results', sendTo: 'Send to (empty = company manager)',
      sendMgmt: 'Send management form', mgmtLink: 'Copy form link', importT: 'Import trainees', importD: 'Excel, CSV, Word or PDF with names and emails. You can check the list before adding.',
      addOne: 'Add trainees by email', addOneD: 'One per line: name, email', template: 'Excel template', importFound: '{n} trainees found — add them?', importNone: 'No email addresses found in this file.',
      forceCert: 'Issue certificate (override)', forceCertD: 'Issues a certificate whatever the results, emails it to the trainee and the manager, and records your reason in the audit log.', certType: 'Certificate type',
      certSent: 'Certificate emailed', companyInfo: 'Company details', mgmtFb: 'Management feedback', noMgmt: 'Not received yet',
      fbItems: 'Average per question', fbTrainers: 'Trainers', fbRec: 'Would recommend', fbAnswers: 'Answers',
      opsSettings: 'Course workflow', pmEmail: 'Portal manager email (receives all replies)', mailFrom: 'Send from (no-reply address, e.g. academy@inovex-group.com)',
      mailFromD: 'Leave empty to send from info@ with the portal manager as reply-to. The address must be a "Send mail as" alias of info@ and the loader v2 must be installed.',
      sellerT: 'Quotation header', s_name: 'Company name', s_nameAr: 'Company name (Arabic)', s_address: 'Address', s_addressAr: 'Address (Arabic)', s_phone: 'Phone', s_email: 'Email', s_web: 'Website', s_vatNo: 'VAT no.', s_crNo: 'CR no.', s_bank: 'Bank', s_iban: 'IBAN', s_terms: 'Default terms', s_termsAr: 'Default terms (Arabic)',
      pricesT: 'Default price per trainee (SAR)', runDaily: 'Run daily emails now', lastRun: 'Last daily run', dailyDone: 'Daily run: {x}',
      au_time: 'Time', au_by: 'By', au_action: 'Action', au_target: 'Item', au_detail: 'Details', au_reason: 'Reason',
      e_no_receipt: 'Enter the payment receipt number first.', e_no_invoice: 'Enter the Daftara invoice first.', e_already_open: 'This course is already open.', e_no_manager: 'No company manager email on file.',
      e_nothing_changed: 'Nothing was changed.', e_forbidden: 'You do not have permission for this.', e_admin_domain: 'Admins and portal managers need an @inovex-group.com address.', e_cant_remove: 'This person cannot be removed.',
      f_items: 'items', f_receiptNo: 'receipt no.', f_receiptDate: 'receipt date', f_startDate: 'first day', f_lastDay: 'last day', f_reason: 'reason', f_rec: 'recommendation', f_fullName: 'name',
      trainerHomeT: 'My training courses', trainerHomeD: 'Courses assigned to you: schedule, attendance, practical sign-off, results and feedback.', material: 'Course material',
      flow_soon: 'Your assessment opens on {d} (the last training day).', flow_open: 'Your assessment is open until {d}. Fill in the feedback form first — you have one attempt.', flow_done: 'You have taken the assessment.', flow_closed: 'The assessment closed on {d}.', flow_access: 'Online access until {d}.',
      e_assess_not_open: 'The assessment opens on {n}.', e_assess_closed: 'The assessment closed on {n}.', e_no_retake: 'You have already taken this assessment — only one attempt is allowed.', e_assess_trainees_only: 'The assessment is for registered trainees only.', e_materials_mgmt_only: 'The course material of this course is shared with management only.',
      fb2_title: 'Course and trainer feedback', fb2_intro: 'Please rate each statement before you start the assessment. Your answers help us improve the training.', fb2_scale: '1 = very poor · 2 = poor · 3 = average · 4 = good · 5 = excellent',
      fb2_course: 'Course content', fb2_trainer: 'The trainer', fb2_send: 'Send and start the assessment', fb2_missing: 'Please answer every rated statement.', fb2_optional: 'optional',
      sc1: 'Very poor', sc2: 'Poor', sc3: 'Average', sc4: 'Good', sc5: 'Excellent',
      s1: 'Content clarity and structure', s2: 'Quality and currency of the material', s3: 'Relevance and added value', s4: 'Subject knowledge', s5: 'Delivery', s6: 'Interaction and session management', s7: 'Training aids and activities',
      c1: 'The course objectives were clear and defined from the start.', c2: 'Topics followed a logical, step-by-step order that was easy to follow.', c3: 'The balance between theory and practical application was right.', c4: 'The content covered all the course topics fully.',
      c5: 'The information and concepts are up to date.', c6: 'Examples, applications and practical activities were clear and accurate.', c7: 'The training material (presentation, notes, references) was well organised.', c8: 'The content had no unnecessary repetition or filler.',
      c9: 'The content relates to my job and my real training needs.', c10: 'The content clearly improves my professional skills and knowledge.', c11: 'The depth of the content suited the participants\' level.', c12: 'The course met the expectations announced before it started.',
      co1: 'Which topics were most useful to you, and why?', co2: 'Which topics should be added or covered in more depth?', co3: 'Were any parts unclear or in need of updating?', co4: 'Any other suggestions to improve the course content?',
      t1: 'The trainer\'s knowledge of the subject and its content.', t2: 'Answering participants\' questions accurately and clearly.', t3: 'Giving practical examples related to the workplace.',
      t4: 'Clear voice, language and pronunciation.', t5: 'Keeping participants\' attention and avoiding monotony.', t6: 'Presenting topics in a structured, logical order.',
      t7: 'Encouraging participation, discussion and exchange of views.', t8: 'Accepting different opinions and engaging positively with participants.', t9: 'Managing time well and keeping to the session schedule.',
      t10: 'Effective use of visual and technical aids.', t11: 'Variety of individual and group activities and workshop exercises.',
      to1: 'What are the trainer\'s main strengths?', to2: 'How could the trainer improve?', to3: 'Any other comments', rec: 'Would you recommend courses by this trainer to colleagues?', rec_strong: 'Yes, strongly', rec_yes: 'Yes', rec_neutral: 'Neutral', rec_no: 'No',
      mg_title: 'Company satisfaction survey', mg_intro: 'This survey measures how satisfied your company is with the training and how it helped your team and operations. It takes about 3 minutes.',
      mg_company: 'Company', mg_sector: 'Industrial sector', mg_size: 'Company size', sz_small: 'Small (under 50 employees)', sz_medium: 'Medium (50–249)', sz_large: 'Large (250 or more)', mg_part: 'Employees who took part',
      mg_name: 'Your name', mg_title2: 'Job title', mg_email: 'Email (optional)', mg_sA: 'Course content and organisation', mg_sB: 'Impact and return on investment', mg_sC: 'Overall impression',
      ga5: 'Excellent', ga4: 'Very good', ga3: 'Good', ga2: 'Acceptable', ga1: 'Poor', gb4: 'Strongly agree', gb3: 'Agree', gb2: 'Neutral', gb1: 'Disagree',
      a1: 'How well the course content fits our company\'s needs.', a2: 'How current the topics and practical applications are.', a3: 'The trainer\'s competence and industrial experience.', a4: 'Equipment and technology used during the training.', a5: 'Logistics and scheduling of the course.',
      b1: 'The course raised the skills of the participating employees.', b2: 'The concepts can be applied directly in our workplace.', b3: 'The course helped reduce operating errors.', b4: 'The course improved safety and quality procedures.', b5: 'The course is excellent value for the cost and time invested.',
      mrec: 'Would you recommend this course to other companies in your sector?', mrec_yes: 'Yes, definitely', mrec_changes: 'Yes, with some changes', mrec_no: 'No',
      mg_strengths: 'What were the main strengths of this course?', mg_improve: 'What should be improved in future?', mg_topics: 'Which topics or courses would you like your staff to take next?',
      mg_send: 'Send', mg_thanks: 'Thank you — your feedback has been received.', mg_done: 'This form was already submitted for your company. You can send it again to update the answers.',
      certPdf: 'Download PDF', loaderD: 'Daily emails run automatically on the first portal visit of the day. Install loader v2 in Apps Script for a fixed 7:00 run.'
    },
    ar: {
      ta_title: 'أكاديمية INOVEX — تقييم المدربين', ta_sub: 'PC-101 الطلاء بالبودرة · للمتقدمين لوظيفة مدرب', ta_intro: 'هذا التقييم جزء من طلبك للانضمام كمدرب في أكاديمية INOVEX. أدخل بياناتك وارفع سيرتك الذاتية، وسنرسل لك رمزاً من 6 أرقام بالبريد للبدء.',
      ta_rules: 'القواعد', ta_r1: 'محاولة واحدة فقط، ومدتها 60 دقيقة تبدأ عند الضغط على "ابدأ".', ta_r2: 'الجزء أ: 32 سؤالاً من PC-101 (النجاح 28). الجزء ب: 8 مواقف تدريبية (النجاح 6). الجزء ج: 3 إجابات كتابية يقيّمها فريقنا.', ta_r3: 'تُحفظ إجاباتك أولاً بأول، وعند انتهاء الوقت يُرسل الاختبار تلقائياً.', ta_r4: 'أجب بنفسك ولا تشارك الأسئلة مع أحد.',
      ta_name: 'الاسم الكامل', ta_mobile: 'الجوال (واتساب)', ta_cv: 'السيرة الذاتية (PDF أو Word أو صورة، حتى 5 ميغابايت)', ta_send: 'أرسل لي الرمز', ta_codeSent: 'أرسلنا رمزاً من 6 أرقام إلى {e}. أدخله أدناه.', ta_verify: 'تأكيد', ta_ready: 'جاهز للبدء؟', ta_readyD: 'يبدأ مؤقت الـ 60 دقيقة عند الضغط على "ابدأ" ولا يتوقف إذا أغلقت الصفحة.', ta_start: 'ابدأ الاختبار', ta_continue: 'متابعة الاختبار',
      ta_partA: 'الجزء أ · أسئلة PC-101', ta_partB: 'الجزء ب · مواقف تدريبية', ta_partC: 'الجزء ج · إجابات كتابية', ta_left: 'الوقت المتبقي', ta_answered: 'أُجيب {n} من {t}', ta_submit: 'إرسال الاختبار', ta_confirm: 'إرسال الآن؟ هناك {n} سؤال بلا إجابة، ولا يمكن تعديل الإجابات بعد الإرسال.', ta_confirm0: 'إرسال الآن؟ لا يمكن تعديل الإجابات بعد الإرسال.', ta_writeHint: 'اكتب بالعربية أو الإنجليزية. الإجابة الواضحة العملية أفضل من الطويلة.',
      ta_done: 'شكراً لك يا {n}', ta_doneD: 'تم استلام تقييمك. سيراجع فريقنا إجاباتك الكتابية وسيرتك الذاتية ويتواصل معك.', ta_passed: 'ناجح', ta_notPassed: 'غير ناجح', ta_scoreA: 'أسئلة PC-101', ta_scoreB: 'المواقف التدريبية', ta_total: 'المجموع', ta_timeUp: 'انتهى الوقت — تم إرسال إجاباتك.', ta_saved: 'تم الحفظ', ta_resumeHint: 'بدأت من قبل؟ أدخل نفس البريد واضغط "أرسل لي الرمز" للمتابعة (دون سيرة ذاتية).',
      tapp_edit: 'تعديل', tapp_editT: 'تعديل بيانات المتقدم', tapp_resend: 'إعادة إرسال الرمز', tapp_resent: 'أُرسل رمز جديد إلى {e}.', tapp_sendRes: 'إرسال النتيجة', tapp_sendResT: 'إرسال النتيجة للمتقدم بالبريد', tapp_resSent: 'أُرسلت النتيجة إلى {e}.', tapp_withWritten: 'تضمين درجة الإجابات الكتابية', tapp_withDecision: 'تضمين القرار (قائمة مختصرة / مقابلة / مقبول / لم يُختر)', tapp_msg: 'رسالة إضافية (اختياري)', tapp_resLang: 'لغة البريد', tapp_resendCode: 'إرسال رمز جديد للبريد الجديد', tapp_delQ: 'حذف طلب {n}؟ سيتم حذف الإجابات أيضاً. اذكر السبب.', e_email_taken: 'يوجد طلب آخر بنفس البريد.', e_tapp_not_done: 'المتقدم لم يرسل الاختبار بعد.', tapps: 'المتقدمون للتدريب', tapp_link: 'رابط المتقدمين', tapp_copy: 'نسخ الرابط', tapp_copied: 'تم نسخ الرابط', tapp_none: 'لا يوجد متقدمون بعد.', tapp_written: 'الكتابي', tapp_decision: 'القرار', tapp_cv: 'السيرة', tapp_open: 'فتح', tapp_status_code_sent: 'أُرسل الرمز', tapp_status_verified: 'تم التحقق', tapp_status_started: 'قيد الاختبار', tapp_status_submitted: 'بانتظار المراجعة', tapp_status_reviewed: 'تمت المراجعة',
      tapp_dec_: '—', tapp_dec_shortlisted: 'قائمة مختصرة', tapp_dec_interview: 'مقابلة', tapp_dec_hired: 'تم التعيين', tapp_dec_rejected: 'مرفوض', tapp_notes: 'ملاحظات', tapp_saveReview: 'حفظ المراجعة', tapp_byModule: 'PC-101 حسب الوحدة', tapp_answers: 'الإجابات', tapp_yourAns: 'الإجابة', tapp_correctAns: 'الصحيحة', tapp_reset: 'السماح بمحاولة جديدة', tapp_resetQ: 'مسح إجابات هذا المتقدم ليعيد الاختبار؟ اذكر السبب.', tapp_delete: 'حذف', tapp_deleteQ: 'حذف هذا المتقدم وإجاباته؟ اذكر السبب.', tapp_back: 'كل المتقدمين', tapp_scoreOf: 'الدرجة /{m}',
      e_tapp_done: 'هذا البريد أكمل تقييم المدربين من قبل.', e_tapp_invalid: 'رابط الاختبار لم يعد صالحاً. ابدأ من جديد من صفحة المتقدمين.', e_cv_type: 'ارفع السيرة الذاتية بصيغة PDF أو Word أو صورة.', e_cv_big: 'السيرة الذاتية كبيرة (الحد 5 ميغابايت).', e_time_over: 'انتهى الوقت.', e_code_wait: 'انتظر دقيقة قبل طلب رمز جديد.', e_tapp_none: 'لا يوجد طلب بهذا البريد. عبّئ النموذج أولاً.', ta_resend: 'إعادة إرسال الرمز', ta_resendIn: 'إعادة الإرسال بعد {s} ث', ta_resent: 'أُرسل رمز جديد إلى {e}.', ta_changeEmail: 'البريد خاطئ؟ غيّره',
      st_name: 'الاسم', st_title: 'المسمى الوظيفي', st_phone: 'الجوال', st_courses: 'الدورات (للمدربين)', st_coursesD: 'المدرب: اختر الدورات التي يتولاها (جميع مجموعات التدريب حالياً ومستقبلاً).', st_invite: 'إرسال رمز تأكيد بالبريد لينشئ الشخص كلمة المرور بنفسه', st_edit: 'تعديل', st_editT: 'تعديل بيانات عضو الفريق', st_resend: 'إرسال بريد الدخول', st_pw: 'تم إنشاء كلمة المرور', st_code: 'يدخل برمز يصله بالبريد', st_nopw: 'بانتظار إنشاء كلمة المرور', st_invited: 'أُرسل الرمز {d}', st_sent: 'تم إرسال بريد الدخول إلى {e}.', st_last: 'آخر دخول', e_trainer_course: 'اختر دورة واحدة على الأقل للمدرب.', st_emailFixed: 'لا يمكن تغيير البريد. لاستخدام بريد آخر احذف الشخص وأضف البريد الجديد.',
      ss_title: 'إنشاء كلمة المرور', ss_sub: 'أدخل الرمز المكوّن من 6 أرقام من بريد الدعوة واختر كلمة مرور. في المرات القادمة سجّل الدخول ببريدك وكلمة المرور هذه.', ss_btn: 'تأكيد وتسجيل الدخول', ss_link: 'مدرب أو من فريق العمل؟ أول مرة — أنشئ كلمة المرور',
      salesT: 'الربط مع تقارير المبيعات', salesRfq: 'رقم طلب العرض في المبيعات', salesEng: 'مهندس المبيعات', salesSynced: 'آخر مزامنة', salesSync: 'مزامنة مع المبيعات الآن',
      salesD: 'أرقام المبيعات هي الأرقام الرسمية: رقم عرض السعر يأتي من تقارير المبيعات. تُنسخ أرقام أمر الشراء وفاتورة دفترة وسند القبض في الاتجاهين، وتُرحّل حركة المستودع من فاتورة المبيعات.',
      salesNew: 'اختر مهندس المبيعات الذي باع هذا التدريب. ستُنشأ صفقة في تقارير المبيعات لهذه الشركة وتُحسب ضمن أهداف المهندس.', salesCreate: 'إنشاء صفقة المبيعات',
      salesQuote: 'مرتبط بتقارير المبيعات: رقم عرض السعر هو رمز العرض في المبيعات.', salesOn: 'مرتبط · {n} مهندس مبيعات · آخر مزامنة {d}', salesOff: 'غير مرتبط (لم يتم العثور على قاعدة بيانات المبيعات).', salesDone: 'المزامنة: {x}',
      e_sales_customer_taken: 'هذه الشركة تابعة لمهندس آخر في تقارير المبيعات: {n}. اختر ذلك المهندس أو اطلب من المسؤول نقل العميل.', e_sales_off: 'تقارير المبيعات غير مرتبطة.', e_sales_linked: 'مرتبط بالفعل بصفقة المبيعات {n}.', e_sales_table_missing: 'جدول ناقص في تقارير المبيعات: {n}',
      pipelineTab: 'مسار الطلبات', auditTab: 'سجل التدقيق', trainerNav: 'دوراتي (مدرب)', rolesT: 'الأشخاص والصلاحيات', role: 'الصلاحية', r_admin: 'مسؤول', r_portal: 'مدير البوابة', r_trainer: 'مدرب', r_none: 'بدون صلاحية',
      rolesD: 'المسؤول يدير كل شيء بما في ذلك الأشخاص والإعدادات. مدير البوابة يدير الطلبات والدورات والمتدربين والشهادات. المدرب يرى الدورات المسندة إليه فقط (أي بريد).',
      addPerson: 'إضافة شخص', assignCourses: 'تحديد الدورات', groupsN: '{n} مجموعات تدريب', assignD: 'اختر الدورات التي يتولاها هذا المدرب. سيرى جميع مجموعات التدريب لهذه الدورات حالياً ومستقبلاً، ولا شيء غيرها.', onlyAdmins: 'المسؤولون فقط يغيرون الصلاحيات.', groupsOf: 'الدورات',
      st_rfq: 'طلب', st_registered: 'مسجلة', st_quoted: 'عرض سعر', st_po: 'أمر شراء', st_invoiced: 'فاتورة', st_paid: 'مدفوع', st_open: 'الدورة مفتوحة', st_completed: 'مكتملة',
      newReq: 'طلب جديد', daysIn: 'يوم', noCards: 'لا شيء هنا',
      q_title: 'عرض سعر', q_no: 'رقم العرض', q_items: 'البنود', q_desc: 'الوصف', q_descAr: 'الوصف بالعربية', q_qty: 'الكمية', q_price: 'سعر الوحدة (ريال)', q_lineTotal: 'الإجمالي',
      q_addLine: 'إضافة بند', q_discount: 'الخصم (ريال)', q_vat: 'الضريبة %', q_valid: 'الصلاحية (أيام)', q_attn: 'عناية', q_notes: 'ملاحظات / شروط', q_notesAr: 'ملاحظات / شروط بالعربية',
      q_sub: 'المجموع', q_net: 'الصافي', q_total: 'الإجمالي (ريال)', q_preview: 'معاينة PDF', q_save: 'حفظ العرض', q_send: 'حفظ وإرسال للعميل', q_sentTo: 'أُرسل إلى', q_validUntil: 'ساري حتى',
      q_to: 'إلى', q_from: 'من', q_bank: 'البنك', q_def: 'تدريب الطلاء بالبودرة — PC-101 (لكل متدرب)',
      po_t: 'أمر الشراء (من العميل)', inv_t: 'الفاتورة — تصدر من دفترة', rc_t: 'سند القبض — يصدر من دفترة', rc_no: 'رقم السند', rc_date: 'تاريخ السند', rc_amount: 'المبلغ (ريال)',
      inv_no: 'رقم فاتورة دفترة', file: 'الملف (PDF)', viewFile: 'عرض الملف', open_t: 'فتح الدورة', open_D: 'إدخال رقم سند القبض يفتح هذه الخطوة. فتح الدورة ينشئ رموز الوصول ويرسلها لمدير الشركة.',
      startDate: 'أول يوم تدريب', lastDay: 'آخر يوم تدريب', codeMode: 'رموز الوصول', cm_shared: 'رمز واحد لجميع المقاعد (يُرسل للمدير)', cm_perSeat: 'رمز لكل مقعد',
      audience: 'محتوى الدورة متاح لـ', au_all: 'الجميع (المتدربون والإدارة)', au_trainees: 'المتدربون فقط', au_management: 'الإدارة فقط',
      trainersF: 'بريد المدربين (مفصول بفواصل)', trainerName: 'اسم المدرب (في الجدول)', dayStart: 'بداية اليوم (اختياري)', dayEnd: 'نهاية اليوم (اختياري)', notifyMgr: 'إرسال الرموز لمدير الشركة',
      openBtn: 'فتح الدورة', opened: 'تم فتح الدورة', windows: 'الاختبار {a} ← {b} · الوصول حتى {c} · استبيان الإدارة {d}',
      regT: 'تسجيل الشركة', regEdit: 'تسجيل / تعديل الشركة', reqT: 'الطلب', editData: 'تعديل البيانات', reasonF: 'سبب التعديل', classic: 'العرض السابق',
      flowT: 'خطة الدورة', assessWin: 'فترة الاختبار', accessUntil: 'الوصول الإلكتروني حتى', mgmtDay: 'استبيان الإدارة', codesT: 'رموز الوصول', copied: 'تم النسخ',
      sentFlags: 'الرسائل المرسلة', fl_open: 'فتح الاختبار', fl_remind: 'تذكير', fl_results: 'النتائج', fl_mgmt: 'استبيان الإدارة',
      editPlan: 'تعديل التواريخ / الفئة / المدربين', sendResults: 'إرسال النتائج للمدير', sendDetailed: 'إرسال نتائج تفصيلية', sendTo: 'إرسال إلى (فارغ = مدير الشركة)',
      sendMgmt: 'إرسال استبيان الإدارة', mgmtLink: 'نسخ رابط الاستبيان', importT: 'استيراد المتدربين', importD: 'ملف Excel أو CSV أو Word أو PDF بالأسماء والبريد. يمكنك مراجعة القائمة قبل الإضافة.',
      addOne: 'إضافة متدربين بالبريد', addOneD: 'سطر لكل متدرب: الاسم، البريد', template: 'قالب Excel', importFound: 'تم العثور على {n} متدرب — إضافتهم؟', importNone: 'لا توجد عناوين بريد في هذا الملف.',
      forceCert: 'إصدار شهادة (استثناء)', forceCertD: 'يصدر شهادة بغض النظر عن النتائج ويرسلها للمتدرب والمدير ويسجل السبب في سجل التدقيق.', certType: 'نوع الشهادة',
      certSent: 'أُرسلت الشهادة', companyInfo: 'بيانات الشركة', mgmtFb: 'تقييم الإدارة', noMgmt: 'لم يصل بعد',
      fbItems: 'المتوسط لكل سؤال', fbTrainers: 'المدربون', fbRec: 'يوصي', fbAnswers: 'الإجابات',
      opsSettings: 'مسار الدورات', pmEmail: 'بريد مدير البوابة (يستقبل جميع الردود)', mailFrom: 'الإرسال من (عنوان لا يستقبل، مثل academy@inovex-group.com)',
      mailFromD: 'اتركه فارغاً للإرسال من info@ مع الرد لمدير البوابة. يجب أن يكون العنوان «إرسال بريد باسم» في info@ وأن يُثبَّت المحمّل الإصدار 2.',
      sellerT: 'ترويسة عرض السعر', s_name: 'اسم الشركة', s_nameAr: 'اسم الشركة بالعربية', s_address: 'العنوان', s_addressAr: 'العنوان بالعربية', s_phone: 'الهاتف', s_email: 'البريد', s_web: 'الموقع', s_vatNo: 'الرقم الضريبي', s_crNo: 'السجل التجاري', s_bank: 'البنك', s_iban: 'الآيبان', s_terms: 'الشروط', s_termsAr: 'الشروط بالعربية',
      pricesT: 'السعر الافتراضي لكل متدرب (ريال)', runDaily: 'تشغيل الرسائل اليومية الآن', lastRun: 'آخر تشغيل', dailyDone: 'التشغيل اليومي: {x}',
      au_time: 'الوقت', au_by: 'بواسطة', au_action: 'الإجراء', au_target: 'العنصر', au_detail: 'التفاصيل', au_reason: 'السبب',
      e_no_receipt: 'أدخل رقم سند القبض أولاً.', e_no_invoice: 'أدخل فاتورة دفترة أولاً.', e_already_open: 'هذه الدورة مفتوحة بالفعل.', e_no_manager: 'لا يوجد بريد لمدير الشركة.',
      e_nothing_changed: 'لم يتغير شيء.', e_forbidden: 'ليست لديك صلاحية لذلك.', e_admin_domain: 'المسؤولون ومديرو البوابة يحتاجون بريد @inovex-group.com.', e_cant_remove: 'لا يمكن إزالة هذا الشخص.',
      f_items: 'البنود', f_receiptNo: 'رقم السند', f_receiptDate: 'تاريخ السند', f_startDate: 'أول يوم', f_lastDay: 'آخر يوم', f_reason: 'السبب', f_rec: 'التوصية', f_fullName: 'الاسم',
      trainerHomeT: 'دوراتي التدريبية', trainerHomeD: 'الدورات المسندة إليك: الجدول والحضور واعتماد العملي والنتائج والتقييم.', material: 'محتوى الدورة',
      flow_soon: 'يفتح اختبارك في {d} (آخر يوم تدريب).', flow_open: 'الاختبار متاح حتى {d}. املأ نموذج التقييم أولاً — لديك محاولة واحدة.', flow_done: 'لقد أديت الاختبار.', flow_closed: 'أُغلق الاختبار في {d}.', flow_access: 'الوصول الإلكتروني حتى {d}.',
      e_assess_not_open: 'يفتح الاختبار في {n}.', e_assess_closed: 'أُغلق الاختبار في {n}.', e_no_retake: 'لقد أديت هذا الاختبار — يُسمح بمحاولة واحدة فقط.', e_assess_trainees_only: 'الاختبار للمتدربين المسجلين فقط.', e_materials_mgmt_only: 'محتوى هذه الدورة متاح للإدارة فقط.',
      fb2_title: 'تقييم الدورة والمدرب', fb2_intro: 'يرجى تقييم كل عبارة قبل بدء الاختبار. إجاباتك تساعدنا على تطوير التدريب.', fb2_scale: '1 = ضعيف جداً · 2 = ضعيف · 3 = متوسط · 4 = جيد · 5 = ممتاز',
      fb2_course: 'محتوى الدورة', fb2_trainer: 'المدرب', fb2_send: 'إرسال وبدء الاختبار', fb2_missing: 'يرجى الإجابة على جميع العبارات.', fb2_optional: 'اختياري',
      sc1: 'ضعيف جداً', sc2: 'ضعيف', sc3: 'متوسط', sc4: 'جيد', sc5: 'ممتاز',
      s1: 'وضوح المحتوى وهيكليته', s2: 'جودة المادة العلمية والحداثة', s3: 'الملاءمة والقيمة المضافة', s4: 'التمكن العلمي والمعرفي', s5: 'أسلوب الطرح والتقديم', s6: 'التفاعل وإدارة القاعة', s7: 'استخدام الوسائل والأنشطة التدريبية',
      c1: 'كانت أهداف محتوى الدورة واضحة ومحددة منذ البداية.', c2: 'تم تسلسل الموضوعات بأسلوب منطقي وتدريجي يسهل الفهم.', c3: 'التوازن بين الأجزاء النظرية والتطبيقات العملية في المحتوى كان مناسباً.', c4: 'تغطية المحتوى للموضوعات كانت شاملة واستوعبت جميع محاور الدورة.',
      c5: 'حداثة المعلومات والمفاهيم العلمية المطروحة في المادة التدريبية.', c6: 'وضوح ودقة الأمثلة والتطبيقات والأنشطة العملية المرفقة بالمحتوى.', c7: 'جودة وسهولة تنظيم الحقيبة/المادة التدريبية (العروض، المذكرات، المراجع).', c8: 'يخلو المحتوى من التكرار غير المبرر أو الحشو الزائد.',
      c9: 'مدى ارتباط محتوى الدورة بطبيعة عملك واحتياجاتك التدريبية الفعلية.', c10: 'يسهم المحتوى في تطوير مهاراتك ومعارفك المهنية بشكل ملموس.', c11: 'عمق المحتوى العلمي كان مناسباً لمستوى المشاركين الحاضرين.', c12: 'يحقق المحتوى التوقعات التي أُعلن عنها قبل بدء الدورة.',
      co1: 'ما هي أكثر محاور أو مواضيع الدورة فائدة بالنسبة لك ولماذا؟', co2: 'هل هناك مواضيع ترى أهمية إضافتها أو التوسع فيها مستقبلاً؟', co3: 'هل توجد أجزاء في المحتوى كانت غير واضحة أو تحتاج إلى تعديل/تحديث؟', co4: 'أي مقترحات إضافية لتحسين وتطوير محتوى الدورة؟',
      t1: 'مدى إلمام المدرب بموضوع الدورة ومحتواها العلمي.', t2: 'القدرة على الإجابة عن استفسارات المشاركين بدقة ووضوح.', t3: 'تقديم أمثلة وتطبيقات عملية مرتبطة ببيئة العمل.',
      t4: 'وضوح الصوت واللغة ومخارج الحروف.', t5: 'القدرة على جذب انتباه المشاركين وتجنب الرتابة.', t6: 'التدرج المنهجي والمنطقي في عرض المواضيع.',
      t7: 'تشجيع المشاركة والنقاش البناء وتبادل الآراء.', t8: 'تقبل الآراء المختلفة والتفاعل الإيجابي مع المشاركين.', t9: 'إدارة الوقت بفعالية والالتزام بمواعيد الجلسات.',
      t10: 'الاستخدام الفعال للوسائل التوضيحية والتكنولوجية.', t11: 'تنوع الأنشطة الفردية والجماعية وتمارين الورك شوب.',
      to1: 'ما هي أبرز نقاط القوة لدى المدرب؟', to2: 'ما هي مقترحاتك لتطوير أسلوب المدرب أو تحسين الأداء مستقبلاً؟', to3: 'أي ملاحظات إضافية', rec: 'هل تنصح بالتحاق زملاء آخرين بدورة يقدمها هذا المدرب؟', rec_strong: 'نعم بشدة', rec_yes: 'نعم', rec_neutral: 'محايد', rec_no: 'لا',
      mg_title: 'استبيان تقييم رضا الشركات عن الدورة', mg_intro: 'نهدف من خلال هذا الاستبيان إلى قياس مدى رضا شركتكم عن الدورة التدريبية ومدى انعكاسها على تطوير مهارات العاملين وتحسين الكفاءة التشغيلية. يستغرق نحو 3 دقائق.',
      mg_company: 'اسم الشركة / المنشأة', mg_sector: 'القطاع الصناعي', mg_size: 'حجم الشركة', sz_small: 'صغيرة (أقل من 50 موظف)', sz_medium: 'متوسطة (50 - 249 موظف)', sz_large: 'كبيرة (250 موظف فأكثر)', mg_part: 'عدد الموظفين المشاركين في الدورة',
      mg_name: 'الاسم', mg_title2: 'المسمى الوظيفي', mg_email: 'البريد (اختياري)', mg_sA: 'تقييم محتوى الدورة والتنظيم', mg_sB: 'قياس الأثر والعائد على الاستثمار', mg_sC: 'الانطباع العام والتوصيات',
      ga5: 'ممتاز', ga4: 'جيد جداً', ga3: 'جيد', ga2: 'مقبول', ga1: 'ضعيف', gb4: 'موافق بشدة', gb3: 'موافق', gb2: 'محايد', gb1: 'غير موافق',
      a1: 'مدى ملاءمة محتوى الدورة لاحتياجات الشركة الصناعية.', a2: 'حداثة الموضوعات والتطبيقات العملية المطروحة.', a3: 'كفاءة مدرب الدورة وخبرته في المجال الصناعي.', a4: 'التجهيزات والتقنيات المستخدمة أثناء التدريب.', a5: 'التنسيق اللوجستي ومواعيد تنظيم الدورة.',
      b1: 'ساهمت الدورة في رفع كفاءة ومهارات الموظفين المشاركين.', b2: 'المفاهيم المطروحة قابلة للتطبيق المباشر في بيئة العمل لدينا.', b3: 'ساعدت الدورة في تقليل أخطاء التشغيل.', b4: 'ساهمت الدورة في تحسين إجراءات السلامة العامة والجودة.', b5: 'تعتبر قيمة الدورة ممتازة مقابل التكلفة والوقت المستثمر فيها.',
      mrec: 'هل ترشح هذه الدورة لشركات أخرى في نفس القطاع؟', mrec_yes: 'نعم، بالتأكيد', mrec_changes: 'نعم، مع بعض التعديلات', mrec_no: 'لا',
      mg_strengths: 'ما هي أبرز نقاط القوة في هذه الدورة؟', mg_improve: 'ما هي الجوانب التي تتطلب التحسين أو التطوير مستقبلاً؟', mg_topics: 'ما هي المواضيع أو الدورات الصناعية التي ترغبون في مشاركة موظفيكم بها مستقبلاً؟',
      mg_send: 'إرسال', mg_thanks: 'شكراً لكم — تم استلام تقييمكم.', mg_done: 'تم إرسال هذا الاستبيان لشركتكم من قبل. يمكنكم إرساله مرة أخرى لتحديث الإجابات.',
      certPdf: 'تنزيل PDF', loaderD: 'الرسائل اليومية تعمل تلقائياً مع أول زيارة للبوابة كل يوم. ثبّت المحمّل الإصدار 2 لتشغيل ثابت الساعة 7:00.'
    },
    ur: {
      trainerNav: 'میرے کورس (ٹرینر)', material: 'کورس مواد',
      flow_soon: 'آپ کا امتحان {d} کو کھلے گا (تربیت کا آخری دن)۔', flow_open: 'امتحان {d} تک کھلا ہے۔ پہلے رائے فارم بھریں — صرف ایک کوشش۔', flow_done: 'آپ امتحان دے چکے ہیں۔', flow_closed: 'امتحان {d} کو بند ہو گیا۔', flow_access: 'آن لائن رسائی {d} تک۔',
      e_assess_not_open: 'امتحان {n} کو کھلے گا۔', e_assess_closed: 'امتحان {n} کو بند ہو گیا۔', e_no_retake: 'آپ یہ امتحان دے چکے ہیں — صرف ایک کوشش کی اجازت ہے۔', e_assess_trainees_only: 'امتحان صرف رجسٹرڈ ٹرینیز کے لیے ہے۔', e_materials_mgmt_only: 'اس کورس کا مواد صرف انتظامیہ کے لیے ہے۔',
      fb2_title: 'کورس اور ٹرینر کی رائے', fb2_intro: 'امتحان شروع کرنے سے پہلے ہر بیان کی درجہ بندی کریں۔ آپ کے جوابات تربیت بہتر بنانے میں مدد دیتے ہیں۔', fb2_scale: '1 = بہت کمزور · 2 = کمزور · 3 = اوسط · 4 = اچھا · 5 = بہترین',
      fb2_course: 'کورس کا مواد', fb2_trainer: 'ٹرینر', fb2_send: 'بھیجیں اور امتحان شروع کریں', fb2_missing: 'براہِ کرم ہر بیان کا جواب دیں۔', fb2_optional: 'اختیاری',
      sc1: 'بہت کمزور', sc2: 'کمزور', sc3: 'اوسط', sc4: 'اچھا', sc5: 'بہترین',
      s1: 'مواد کی وضاحت اور ترتیب', s2: 'مواد کا معیار اور جدت', s3: 'مطابقت اور اضافی قدر', s4: 'موضوع پر عبور', s5: 'پیشکش کا انداز', s6: 'شرکت اور نشست کا انتظام', s7: 'تربیتی ذرائع اور سرگرمیاں',
      c1: 'کورس کے مقاصد شروع سے واضح اور متعین تھے۔', c2: 'موضوعات منطقی اور مرحلہ وار ترتیب میں تھے جنہیں سمجھنا آسان تھا۔', c3: 'نظری اور عملی حصوں کا توازن مناسب تھا۔', c4: 'مواد نے کورس کے تمام موضوعات کا مکمل احاطہ کیا۔',
      c5: 'معلومات اور تصورات جدید ہیں۔', c6: 'مثالیں، اطلاقات اور عملی سرگرمیاں واضح اور درست تھیں۔', c7: 'تربیتی مواد (پریزنٹیشن، نوٹس، حوالہ جات) اچھی طرح منظم تھا۔', c8: 'مواد میں غیر ضروری تکرار یا بھرتی نہیں تھی۔',
      c9: 'مواد میرے کام اور حقیقی تربیتی ضروریات سے متعلق ہے۔', c10: 'مواد میری پیشہ ورانہ مہارت اور علم میں واضح اضافہ کرتا ہے۔', c11: 'مواد کی گہرائی شرکاء کی سطح کے مطابق تھی۔', c12: 'کورس نے شروع سے پہلے بتائی گئی توقعات پوری کیں۔',
      co1: 'آپ کے لیے کون سے موضوعات سب سے مفید تھے اور کیوں؟', co2: 'کون سے موضوعات شامل یا مزید تفصیل سے ہونے چاہییں؟', co3: 'کیا کوئی حصہ غیر واضح تھا یا اسے تازہ کرنے کی ضرورت ہے؟', co4: 'کورس کے مواد کو بہتر بنانے کے لیے کوئی اور تجویز؟',
      t1: 'موضوع اور مواد پر ٹرینر کی معلومات۔', t2: 'شرکاء کے سوالات کے درست اور واضح جوابات۔', t3: 'کام کی جگہ سے متعلق عملی مثالیں دینا۔',
      t4: 'واضح آواز، زبان اور تلفظ۔', t5: 'شرکاء کی توجہ برقرار رکھنا اور یکسانیت سے بچنا۔', t6: 'موضوعات کو منظم اور منطقی ترتیب سے پیش کرنا۔',
      t7: 'شرکت، بحث اور تبادلۂ خیال کی حوصلہ افزائی۔', t8: 'مختلف آراء کو قبول کرنا اور شرکاء سے مثبت رابطہ۔', t9: 'وقت کا مؤثر انتظام اور نشستوں کے اوقات کی پابندی۔',
      t10: 'بصری اور تکنیکی ذرائع کا مؤثر استعمال۔', t11: 'انفرادی و گروہی سرگرمیوں اور ورکشاپ مشقوں میں تنوع۔',
      to1: 'ٹرینر کی نمایاں خوبیاں کیا ہیں؟', to2: 'ٹرینر کیسے بہتر ہو سکتا ہے؟', to3: 'کوئی اور تبصرہ', rec: 'کیا آپ ساتھیوں کو اس ٹرینر کے کورس کی سفارش کریں گے؟', rec_strong: 'جی ہاں، ضرور', rec_yes: 'جی ہاں', rec_neutral: 'غیر جانبدار', rec_no: 'نہیں', certPdf: 'PDF ڈاؤن لوڈ کریں'
    },
    hi: {
      trainerNav: 'मेरे कोर्स (प्रशिक्षक)', material: 'कोर्स सामग्री',
      flow_soon: 'आपका आकलन {d} को खुलेगा (प्रशिक्षण का अंतिम दिन)।', flow_open: 'आकलन {d} तक खुला है। पहले फ़ीडबैक फ़ॉर्म भरें — केवल एक प्रयास।', flow_done: 'आप आकलन दे चुके हैं।', flow_closed: 'आकलन {d} को बंद हो गया।', flow_access: 'ऑनलाइन पहुँच {d} तक।',
      e_assess_not_open: 'आकलन {n} को खुलेगा।', e_assess_closed: 'आकलन {n} को बंद हो गया।', e_no_retake: 'आप यह आकलन दे चुके हैं — केवल एक प्रयास की अनुमति है।', e_assess_trainees_only: 'आकलन केवल पंजीकृत प्रशिक्षुओं के लिए है।', e_materials_mgmt_only: 'इस कोर्स की सामग्री केवल प्रबंधन के लिए है।',
      fb2_title: 'कोर्स और प्रशिक्षक फ़ीडबैक', fb2_intro: 'आकलन शुरू करने से पहले हर कथन को रेट करें। आपके उत्तर प्रशिक्षण सुधारने में मदद करते हैं।', fb2_scale: '1 = बहुत खराब · 2 = खराब · 3 = औसत · 4 = अच्छा · 5 = उत्कृष्ट',
      fb2_course: 'कोर्स सामग्री', fb2_trainer: 'प्रशिक्षक', fb2_send: 'भेजें और आकलन शुरू करें', fb2_missing: 'कृपया हर कथन का उत्तर दें।', fb2_optional: 'वैकल्पिक',
      sc1: 'बहुत खराब', sc2: 'खराब', sc3: 'औसत', sc4: 'अच्छा', sc5: 'उत्कृष्ट',
      s1: 'सामग्री की स्पष्टता और संरचना', s2: 'सामग्री की गुणवत्ता और नवीनता', s3: 'प्रासंगिकता और अतिरिक्त मूल्य', s4: 'विषय का ज्ञान', s5: 'प्रस्तुति', s6: 'सहभागिता और सत्र प्रबंधन', s7: 'प्रशिक्षण साधन और गतिविधियाँ',
      c1: 'कोर्स के उद्देश्य शुरू से स्पष्ट और निर्धारित थे।', c2: 'विषय तार्किक, क्रमबद्ध तरीके से थे और समझना आसान था।', c3: 'सिद्धांत और व्यावहारिक भाग का संतुलन सही था।', c4: 'सामग्री ने कोर्स के सभी विषयों को पूरी तरह कवर किया।',
      c5: 'जानकारी और अवधारणाएँ अद्यतन हैं।', c6: 'उदाहरण, अनुप्रयोग और व्यावहारिक गतिविधियाँ स्पष्ट और सटीक थीं।', c7: 'प्रशिक्षण सामग्री (प्रेज़ेंटेशन, नोट्स, संदर्भ) अच्छी तरह व्यवस्थित थी।', c8: 'सामग्री में अनावश्यक दोहराव या भराव नहीं था।',
      c9: 'सामग्री मेरे काम और वास्तविक प्रशिक्षण ज़रूरतों से जुड़ी है।', c10: 'सामग्री मेरे पेशेवर कौशल और ज्ञान को स्पष्ट रूप से बढ़ाती है।', c11: 'सामग्री की गहराई प्रतिभागियों के स्तर के अनुकूल थी।', c12: 'कोर्स ने शुरू होने से पहले बताई गई अपेक्षाएँ पूरी कीं।',
      co1: 'कौन से विषय आपके लिए सबसे उपयोगी थे और क्यों?', co2: 'कौन से विषय जोड़े जाने या विस्तार से होने चाहिए?', co3: 'क्या कोई भाग अस्पष्ट था या अद्यतन की ज़रूरत है?', co4: 'कोर्स सामग्री सुधारने के लिए कोई और सुझाव?',
      t1: 'विषय और सामग्री पर प्रशिक्षक का ज्ञान।', t2: 'प्रतिभागियों के प्रश्नों का सटीक और स्पष्ट उत्तर।', t3: 'कार्यस्थल से जुड़े व्यावहारिक उदाहरण देना।',
      t4: 'स्पष्ट आवाज़, भाषा और उच्चारण।', t5: 'प्रतिभागियों का ध्यान बनाए रखना और एकरसता से बचना।', t6: 'विषयों को व्यवस्थित, तार्किक क्रम में प्रस्तुत करना।',
      t7: 'भागीदारी, चर्चा और विचारों के आदान-प्रदान को प्रोत्साहित करना।', t8: 'अलग-अलग राय स्वीकार करना और प्रतिभागियों से सकारात्मक जुड़ाव।', t9: 'समय का अच्छा प्रबंधन और सत्र समय का पालन।',
      t10: 'दृश्य और तकनीकी साधनों का प्रभावी उपयोग।', t11: 'व्यक्तिगत व समूह गतिविधियों और वर्कशॉप अभ्यासों में विविधता।',
      to1: 'प्रशिक्षक की मुख्य खूबियाँ क्या हैं?', to2: 'प्रशिक्षक कैसे बेहतर हो सकते हैं?', to3: 'कोई अन्य टिप्पणी', rec: 'क्या आप सहकर्मियों को इस प्रशिक्षक के कोर्स की सलाह देंगे?', rec_strong: 'हाँ, ज़रूर', rec_yes: 'हाँ', rec_neutral: 'तटस्थ', rec_no: 'नहीं', certPdf: 'PDF डाउनलोड करें'
    }
  };
  if (typeof I18N !== 'undefined') ['en', 'ar', 'ur', 'hi'].forEach(l => { if (I18N[l]) Object.keys(TX[l]).forEach(k => { if (!(k in I18N[l]) || /^(e_|f_)/.test(k) === false) I18N[l][k] = TX[l][k]; }); });

  /* ---------------------------------------------------------------- shared */
  const C = () => window.IA_CORE;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const t = (k, v) => C().t(k, v), esc = s => C().esc(s), api = (a, d) => C().api(a, d);
  const STAGES = ['rfq', 'registered', 'quoted', 'po', 'invoiced', 'paid', 'open', 'completed'];
  const stageKey = s => s === 'released' ? 'open' : STAGES.indexOf(s) >= 0 ? s : 'rfq';
  const today = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  const addD = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const d10 = d => d ? String(d).slice(0, 10) : '';
  const money = n => (Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const fd = d => d ? C().fmtDate(d) : '—';
  const REGL = { company: 'rg_company', crNo: 'rg_cr', country: 'rg_country', city: 'rg_city', address: 'rg_address', companyEmail: 'rg_companyEmail', companyPhone: 'rg_companyPhone', managerName: 'managerName', managerTitle: 'rg_title', managerEmail: 'managerEmail', managerMobile: 'rg_mobile', course: 'rg_course', trainees: 'rg_trainees', preferredDates: 'rg_dates', location: 'rg_location' };
  const regLabel = k => k === 'company' ? t('company').replace(/\s*\(.*\)/, '') : t(REGL[k] || k);
  const flash = m => { C().S.flash = { ok: m }; };
  const toast = m => C().alertless(m);
  const EXTRA = {
    mammoth: 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js',
    pdfjs: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
    pdfworker: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
  };
  const loadedX = {};
  const lib = k => loadedX[k] || (loadedX[k] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = EXTRA[k]; s.onload = res; s.onerror = () => { loadedX[k] = null; rej(new Error('network')); }; document.head.appendChild(s); }));
  const copy = async txt => { try { await navigator.clipboard.writeText(txt); toast(t('copied')); } catch (e) { prompt('', txt); } };
  const fileInput = (accept) => new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = () => res(i.files[0] || null); i.click(); });
  async function fileObj(f) { if (!f) return null; if (f.size > 10e6) throw new Error('file_too_big'); return { data: await C().fileB64(f), type: f.type || 'application/pdf', name: f.name }; }

  /* ---------------------------------------------------------------- trainee: feedback form (before the assessment) */
  const SEC_C = [['s1', [1, 2, 3, 4]], ['s2', [5, 6, 7, 8]], ['s3', [9, 10, 11, 12]]], SEC_T = [['s4', [1, 2, 3]], ['s5', [4, 5, 6]], ['s6', [7, 8, 9]], ['s7', [10, 11]]];
  function likert(name, label, n, opts) {
    const keys = opts || [1, 2, 3, 4, 5].map(v => [v, t('sc' + v)]);
    return `<div class="lk" data-q="${name}"><div class="lq">${esc(label)}</div><div class="lo">${keys.map(o => `<label title="${esc(o[1])}"><input type="radio" name="${name}" value="${o[0]}"><span>${n === 'text' ? esc(o[1]) : o[0]}</span></label>`).join('')}</div></div>`;
  }
  function feedbackForm(course) {
    return new Promise(resolve => {
      const back = document.createElement('div'); back.className = 'modal-back';
      const dir = (I18N[C().S.lang] || I18N.en)._dir;
      back.innerHTML = `<form class="modal fb2" dir="${dir}"><h3>${esc(t('fb2_title'))} — ${esc(course)}</h3><p class="hint">${esc(t('fb2_intro'))}</p><p class="hint">${esc(t('fb2_scale'))}</p>
        <h4 class="fbh">${esc(t('fb2_course'))}</h4>${SEC_C.map(s => `<div class="fbs"><b>${esc(t(s[0]))}</b>${s[1].map(i => likert('c' + i, t('c' + i))).join('')}</div>`).join('')}
        ${['co1', 'co2', 'co3', 'co4'].map(k => `<label class="field wide"><span>${esc(t(k))} <i class="hint">(${esc(t('fb2_optional'))})</i></span><textarea name="${k}" rows="2" maxlength="1000"></textarea></label>`).join('')}
        <h4 class="fbh">${esc(t('fb2_trainer'))}</h4>${SEC_T.map(s => `<div class="fbs"><b>${esc(t(s[0]))}</b>${s[1].map(i => likert('t' + i, t('t' + i))).join('')}</div>`).join('')}
        ${likert('rec', t('rec'), 'text', ['strong', 'yes', 'neutral', 'no'].map(k => [k, t('rec_' + k)]))}
        ${['to1', 'to2', 'to3'].map(k => `<label class="field wide"><span>${esc(t(k))} <i class="hint">(${esc(t('fb2_optional'))})</i></span><textarea name="${k}" rows="2" maxlength="1000"></textarea></label>`).join('')}
        <div class="msg err hidden" id="fberr"></div><div class="modal-actions"><button type="button" class="btn ghost" data-x>${t('cancel')}</button><button class="btn gold">${esc(t('fb2_send'))}</button></div></form>`;
      document.body.appendChild(back);
      const form = $('form', back);
      const close = v => { back.remove(); resolve(v); };
      $('[data-x]', back).onclick = () => close(false);
      form.onsubmit = async e => {
        e.preventDefault();
        const a = {}, miss = [];
        $$('.lk', form).forEach(x => { const q = x.dataset.q, v = (form.querySelector(`input[name="${q}"]:checked`) || {}).value; x.classList.toggle('bad', !v); v ? (a[q] = q === 'rec' ? v : Number(v)) : miss.push(q); });
        ['co1', 'co2', 'co3', 'co4', 'to1', 'to2', 'to3'].forEach(k => { const v = form.elements[k].value.trim(); if (v) a[k] = v; });
        const err = $('#fberr', back);
        if (miss.length) { err.textContent = t('fb2_missing'); err.classList.remove('hidden'); const f = form.querySelector('.lk.bad'); if (f) f.scrollIntoView({ block: 'center' }); return; }
        const b = form.querySelector('button.gold'); C().busy(b, true);
        try { const r = await api('feedback', { course: course, answers: a }); C().S.feedback = r.feedback; close(true); }
        catch (x) { err.textContent = C().errText(x); err.classList.remove('hidden'); C().busy(b, false); }
      };
    });
  }

  /* ---------------------------------------------------------------- public: management feedback form */
  async function mgmtForm(group, tok) {
    const { view } = C();
    view(`<p>${t('loading')}</p>`);
    let g;
    try { g = await api('mgmtGet', { group: decodeURIComponent(group || ''), tok: tok || '' }); }
    catch (e) { return view(`<div class="card auth"><div class="msg err">${C().errText(e)}</div></div>`); }
    const A = [5, 4, 3, 2, 1].map(v => [v, t('ga' + v)]), B = [4, 3, 2, 1].map(v => [v, t('gb' + v)]);
    view(`<div class="card mgf"><h1>${esc(t('mg_title'))}</h1><p class="hint">${esc(t('mg_intro'))}</p>${g.done ? `<div class="msg ok">${esc(t('mg_done'))}</div>` : ''}
      <form id="mgf"><div class="grid2"><label class="field"><span>${esc(t('mg_company'))}</span><input value="${esc(g.company)}" disabled></label>
      <label class="field"><span>${esc(t('mg_sector'))}</span><input name="sector" maxlength="120"></label>
      <label class="field"><span>${esc(t('mg_size'))}</span><select name="size" class="sel"><option value=""></option>${['small', 'medium', 'large'].map(k => `<option value="${k}">${esc(t('sz_' + k))}</option>`).join('')}</select></label>
      <label class="field"><span>${esc(t('mg_part'))}</span><input name="participants" value="${g.trainees || ''}" maxlength="10"></label>
      <label class="field"><span>${esc(t('mg_name'))} *</span><input name="name" required maxlength="80"></label><label class="field"><span>${esc(t('mg_title2'))}</span><input name="title" maxlength="80"></label>
      <label class="field"><span>${esc(t('mg_email'))}</span><input name="email" type="email" dir="ltr"></label></div>
      <h3>${esc(t('mg_sA'))}</h3>${[1, 2, 3, 4, 5].map(i => likert('a' + i, t('a' + i), 'text', A)).join('')}
      <h3>${esc(t('mg_sB'))}</h3>${[1, 2, 3, 4, 5].map(i => likert('b' + i, t('b' + i), 'text', B)).join('')}
      <h3>${esc(t('mg_sC'))}</h3>${likert('rec', t('mrec'), 'text', ['yes', 'changes', 'no'].map(k => [k, t('mrec_' + k)]))}
      ${['strengths', 'improve', 'topics'].map(k => `<label class="field wide"><span>${esc(t('mg_' + k))}</span><textarea name="${k}" rows="2" maxlength="1000"></textarea></label>`).join('')}
      <div class="msg err hidden" id="mgerr"></div><button class="btn gold">${esc(t('mg_send'))}</button></form></div>`);
    const form = $('#mgf');
    form.onsubmit = async e => {
      e.preventDefault();
      const a = {}, miss = [];
      $$('.lk', form).forEach(x => { const q = x.dataset.q, v = (form.querySelector(`input[name="${q}"]:checked`) || {}).value; x.classList.toggle('bad', !v); v ? (a[q] = q === 'rec' ? v : Number(v)) : miss.push(q); });
      ['sector', 'size', 'participants', 'strengths', 'improve', 'topics'].forEach(k => { const v = form.elements[k].value.trim(); if (v) a[k] = v; });
      const err = $('#mgerr');
      if (miss.length) { err.textContent = t('fb2_missing'); err.classList.remove('hidden'); return; }
      const b = form.querySelector('button.gold'); C().busy(b, true);
      try {
        await api('mgmtSubmit', { group: decodeURIComponent(group), tok: tok, name: form.elements.name.value, title: form.elements.title.value, email: form.elements.email.value, answers: a });
        view(`<div class="card auth"><div class="msg ok"><b>✓ ${esc(t('mg_thanks'))}</b></div></div>`);
      } catch (x) { err.textContent = C().errText(x); err.classList.remove('hidden'); C().busy(b, false); }
    };
  }

  /* ---------------------------------------------------------------- admin: pipeline board */
  function board(el, apps) {
    const cols = STAGES.map(s => [s, apps.filter(a => stageKey(a.stage) === s && a.status !== 'rejected' && a.status !== 'closed')]);
    const age = a => Math.max(0, Math.round((Date.now() - new Date(a.releasedAt || a.time).getTime()) / 864e5));
    el.innerHTML = `<div class="toolbar"><div style="flex:1"></div><a class="btn small gold" href="#/admin-req/new">＋ ${t('newReq')}</a></div><div class="board">${cols.map(c => `<div class="bcol"><div class="bh">${esc(t('st_' + c[0]))} <span class="pill">${c[1].length}</span></div>
      ${c[1].length ? c[1].map(a => `<a class="bcard" href="#/admin-req/${encodeURIComponent(a.ref)}"><b>${esc(a.company || '—')}</b><span class="mono">${esc(a.ref)}</span><span class="hint">${esc(a.course || '')}${a.trainees ? ' · ' + esc(a.trainees) + ' ' + t('trainees') : ''}</span><span class="hint">${age(a)} ${t('daysIn')}</span></a>`).join('') : `<p class="hint">${t('noCards')}</p>`}</div>`).join('')}</div>`;
  }

  /* ---------------------------------------------------------------- admin: audit log */
  async function auditTab(el) {
    el.innerHTML = t('loading');
    const r = await api('adminAudit');
    const rows = r.audit;
    const draw = q => {
      const has = x => !q || JSON.stringify(x).toLowerCase().indexOf(q) >= 0;
      el.innerHTML = `<table class="table"><tr><th>${t('au_time')}</th><th>${t('au_by')}</th><th>${t('au_action')}</th><th>${t('au_target')}</th><th>${t('au_detail')}</th><th>${t('au_reason')}</th></tr>` +
        rows.filter(has).slice(0, 500).map(x => `<tr><td class="mono">${esc(String(x.time).replace('T', ' ').slice(0, 16))}</td><td class="mono">${esc(x.by)}</td><td>${esc(x.action)}</td><td class="mono">${esc(x.target)}</td><td class="hint" style="max-width:420px;word-break:break-word">${esc(x.detail)}</td><td>${esc(x.reason)}</td></tr>`).join('') + `</table>`;
    };
    draw('');
    const q = $('#q'); if (q) q.oninput = () => draw(q.value.toLowerCase());
    const csv = $('#csv'); if (csv) csv.onclick = () => C().downloadCsv([['time', 'by', 'action', 'target', 'detail', 'reason']].concat(rows.map(x => [x.time, x.by, x.action, x.target, x.detail, x.reason])), `INOVEX_Academy_audit_${today()}.csv`);
  }

  /* ---------------------------------------------------------------- admin: people and roles */
  async function rolesTab(el, reload) {
    el.innerHTML = t('loading');
    const r = await api('adminAdmins');
    const can = r.canManage, all = r.admins.concat(r.trainers), courses = r.allCourses || ['PC-101'];
    const roleOpts = isCo => [['trainer', t('r_trainer')]].concat(isCo ? [['portal', t('r_portal')], ['admin', t('r_admin')]] : []);
    const status = x => !x.hasPassword && !x.invited && x.role !== 'trainer' ? `<span class="pill">${t('st_code')}</span>` : x.hasPassword ? `<span class="pill ok">${t('st_pw')}</span>` : `<span class="pill gold">${t('st_nopw')}</span>${x.invited ? `<div class="hint">${esc(t('st_invited', { d: fd(x.invited) }))}</div>` : ''}`;
    el.innerHTML = `<p class="hint">${esc(t('rolesD'))}</p>${can ? '' : `<div class="msg">${esc(t('onlyAdmins'))}</div>`}
      <div class="toolbar"><h2 style="margin:0;flex:1">${t('rolesT')}</h2>${can ? `<button class="btn small gold" id="addp">＋ ${t('addPerson')}</button>` : ''}</div>
      <div class="tablewrap"><table class="table"><tr><th>${t('st_name')} / ${t('email')}</th><th>${t('role')}</th><th>${t('groupsOf')}</th><th>${t('status')}</th><th></th></tr>
      ${all.map(x => `<tr><td><b>${esc(x.name || '—')}</b>${x.title ? `<div class="hint">${esc(x.title)}</div>` : ''}<div class="mono hint">${esc(x.email)}${x.phone ? ' · ' + esc(x.phone) : ''}</div>${x.owner ? ' <span class="pill gold">owner</span>' : ''}${x.you ? ' <span class="pill">you</span>' : ''}</td>
        <td>${esc(t('r_' + x.role))}</td>
        <td>${x.role === 'trainer' ? (x.courses.length ? `<b class="mono">${esc(x.courses.join(', '))}</b><div class="hint">${esc(t('groupsN', { n: x.groups.length }))}</div>` : '<span class="hint">—</span>') : '<span class="hint">—</span>'}</td>
        <td>${status(x)}${x.lastLogin ? `<div class="hint">${t('st_last')}: ${fd(x.lastLogin)}</div>` : ''}</td>
        <td style="white-space:nowrap">${can ? `<button class="btn small ghost" data-ed="${esc(x.email)}">✎ ${t('st_edit')}</button> ${!x.owner && !x.you ? `<button class="btn small ghost" data-inv="${esc(x.email)}">✉ ${t('st_resend')}</button>` : ''}` : ''}</td></tr>`).join('')}</table></div>`;
    const courseFields = sel => courses.map(c => ({ name: 'c_' + c, type: 'checkbox', label: c, value: sel.indexOf(c) >= 0 }));
    const pick = v => Object.keys(v).filter(k => k.indexOf('c_') === 0 && v[k]).map(k => k.slice(2));
    const check = v => { if (v.role === 'trainer' && !pick(v).length) throw new Error('trainer_course'); };
    $$('[data-ed]', el).forEach(b => b.onclick = async () => {
      const x = all.find(y => y.email === b.dataset.ed), isCo = /@inovex-group\.com$/i.test(x.email);
      const fields = [{ name: 'name', label: t('st_name'), value: x.name, required: true }, { name: 'title', label: t('st_title'), value: x.title },
        { name: 'phone', label: t('st_phone'), value: x.phone, ltr: true }];
      if (!x.owner && !x.you) fields.push({ name: 'role', label: t('role'), type: 'select', value: x.role, options: roleOpts(isCo).concat([['', t('r_none')]]) });
      const v = await C().dialog(t('st_editT') + ' — ' + x.email, fields.concat(courseFields(x.courses)), { text: t('st_emailFixed') + ' ' + t('st_coursesD'),
        submit: v => { if (v.role === '') return api('adminSetRole', { email: x.email, role: '' }); v.role = v.role || x.role; check(v); return api('adminEditStaff', { email: x.email, name: v.name, title: v.title, phone: v.phone, role: v.role, courses: pick(v) }); } });
      if (v) reload(t('saved'));
    });
    $$('[data-inv]', el).forEach(b => b.onclick = async () => {
      C().busy(b, true);
      try { await api('adminStaffInvite', { email: b.dataset.inv }); reload(t('st_sent', { e: b.dataset.inv })); } catch (e) { toast(C().errText(e)); C().busy(b, false); }
    });
    const add = $('#addp', el);
    if (add) add.onclick = async () => {
      const v = await C().dialog(t('addPerson'), [{ name: 'email', label: t('email'), type: 'email', required: true, ltr: true }, { name: 'name', label: t('st_name'), required: true },
        { name: 'title', label: t('st_title') }, { name: 'phone', label: t('st_phone'), ltr: true },
        { name: 'role', label: t('role'), type: 'select', value: 'trainer', options: roleOpts(true) }].concat(courseFields([]), [{ name: 'invite', type: 'checkbox', label: t('st_invite'), value: true }]),
        { text: t('st_coursesD'), submit: v => { check(v); return api('adminSetRole', { email: v.email, name: v.name, title: v.title, phone: v.phone, role: v.role, courses: v.role === 'trainer' ? pick(v) : [], invite: v.invite }); } });
      if (v) reload(t('saved'));
    };
  }

  /* ---------------------------------------------------------------- staff: confirm the invitation code + create a password */
  function staffSetup(email) {
    const { view, msgBox, busy, errText } = C();
    email = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email || '') ? email : '';
    view(`<div class="card auth"><h2>${t('ss_title')}</h2><p class="hint">${t('ss_sub')}</p>${msgBox()}
      <form id="ssf"><label class="field"><span>${t('email')}</span><input name="email" type="email" required dir="ltr" value="${esc(email)}" autocomplete="username"></label>
      <label class="field"><span>${t('code')}</span><input class="code" name="code" inputmode="numeric" maxlength="6" required autocomplete="one-time-code"></label>
      <label class="field"><span>${t('newPassword')}</span><input name="password" type="password" required minlength="8" dir="ltr" autocomplete="new-password"><div class="hint">${t('pwRule')}</div></label>
      <button class="btn gold" style="width:100%">${t('ss_btn')}</button></form>
      <div class="links"><a href="#/login">${t('signIn')}</a></div></div>`);
    $('#ssf').onsubmit = async e => {
      e.preventDefault(); const f = e.target, b = f.querySelector('button'); busy(b, true);
      try { C().startSession(await api('staffSetup', { email: f.email.value, code: f.code.value, password: f.password.value, lang: C().S.lang })); }
      catch (err) { let m = f.parentNode.querySelector('.msg'); if (m) m.remove(); m = document.createElement('div'); m.className = 'msg err'; m.textContent = errText(err); f.parentNode.insertBefore(m, f); busy(b, false); }
    };
  }

  /* ---------------------------------------------------------------- admin: settings + feedback additions */
  async function settingsExtra(el, reload) {
    const box = document.createElement('section'); box.className = 'card'; box.style.marginTop = '18px';
    box.innerHTML = t('loading'); el.appendChild(box);
    const s = await api('opsSettings');
    const F = ['name', 'nameAr', 'address', 'addressAr', 'phone', 'email', 'web', 'vatNo', 'crNo', 'bank', 'iban', 'terms', 'termsAr'];
    box.innerHTML = `<h2>${t('opsSettings')}</h2><form id="ops"><div class="grid2">
      <label class="field"><span>${t('pmEmail')}</span><input name="portalManager" type="email" dir="ltr" value="${esc(s.portalManager)}"></label>
      <label class="field"><span>${t('mailFrom')}</span><input name="mailFrom" type="email" dir="ltr" value="${esc(s.mailFrom)}"><small class="hint">${esc(t('mailFromD'))}</small></label></div>
      <h3>${t('sellerT')}</h3><div class="grid2">${F.map(k => `<label class="field"><span>${t('s_' + k)}</span><input name="s_${k}" value="${esc(s.seller[k] || '')}" ${/Ar$/.test(k) ? 'dir="rtl"' : ''}></label>`).join('')}</div>
      <h3>${t('pricesT')}</h3><div class="grid2">${['PC-101', 'SS-101', 'PV-101'].map(c => `<label class="field"><span>${c}</span><input name="p_${c}" type="number" min="0" step="0.01" value="${s.prices[c] != null ? s.prices[c] : ''}"></label>`).join('')}</div>
      ${s.canManage ? `<button class="btn gold">${t('save')}</button>` : `<p class="hint">${t('onlyAdmins')}</p>`}</form>
      <h3>${t('salesT')}</h3><p class="hint" id="slk">…</p>${s.canManage ? `<button type="button" class="btn small ghost" id="ssall">${t('salesSync')}</button>` : ''}
      <p class="hint" style="margin-top:14px">${esc(t('loaderD'))} · ${t('lastRun')}: <span class="mono">${esc(s.lastDaily || '—')}</span></p>${s.canManage ? `<button class="btn small ghost" id="rund">${t('runDaily')}</button>` : ''}`;
    $('#ops', box).onsubmit = async e => {
      e.preventDefault(); const f = e.target, seller = {}, prices = {};
      F.forEach(k => seller[k] = f.elements['s_' + k].value);
      ['PC-101', 'SS-101', 'PV-101'].forEach(c => { const v = f.elements['p_' + c].value; if (v !== '') prices[c] = Number(v); });
      try { await api('opsSaveSettings', { portalManager: f.elements.portalManager.value, mailFrom: f.elements.mailFrom.value, seller, prices }); reload(t('saved')); } catch (x) { toast(C().errText(x)); }
    };
    api('adminSalesInfo').then(x => { $('#slk', box).textContent = x.on ? t('salesOn', { n: (x.engineers || []).length, d: x.lastSync ? new Date(x.lastSync).toLocaleString() : '—' }) : t('salesOff'); }).catch(() => {});
    const ssall = $('#ssall', box);
    if (ssall) ssall.onclick = async () => { C().busy(ssall, true); try { const r = await api('adminSalesSync'); toast(t('salesDone', { x: JSON.stringify(r.result) })); } catch (x) { toast(C().errText(x)); } C().busy(ssall, false); };
    const rd = $('#rund', box);
    if (rd) rd.onclick = async () => { C().busy(rd, true); try { const r = await api('adminRunDaily'); toast(t('dailyDone', { x: JSON.stringify(r.result) })); } catch (x) { toast(C().errText(x)); } C().busy(rd, false); };
  }
  async function feedbackExtra(el) {
    const box = document.createElement('div'); el.appendChild(box);
    const r = await api('adminFeedback');
    const its = r.items || [];
    const CK = Array.from({ length: 12 }, (_, i) => 'c' + (i + 1)), TK = Array.from({ length: 11 }, (_, i) => 't' + (i + 1));
    box.innerHTML = (its.length ? `<h2 style="margin-top:22px">${t('fbItems')}</h2><table class="table"><tr><th></th>${its.map(x => `<th>${esc(x.course)}</th>`).join('')}</tr>` +
      CK.concat(TK).map(k => `<tr><td>${esc(t(k))}</td>${its.map(x => `<td class="mono">${x[k] != null ? x[k] : '—'}</td>`).join('')}</tr>`).join('') + `</table>` : '') +
      ((r.trainers || []).length ? `<h2 style="margin-top:22px">${t('fbTrainers')}</h2><table class="table"><tr><th>${t('trainer')}</th><th>n</th><th>★</th></tr>${r.trainers.map(x => `<tr><td>${esc(x.trainer)}</td><td>${x.n}</td><td class="mono">${x.avg != null ? x.avg : '—'}</td></tr>`).join('')}</table>` : '') +
      (Object.keys(r.recommend || {}).length ? `<h2 style="margin-top:22px">${t('fbRec')}</h2><table class="table">${Object.keys(r.recommend).map(c => `<tr><td>${esc(c)}</td><td>${['strong', 'yes', 'neutral', 'no'].map(k => `${esc(t('rec_' + k))}: <b>${r.recommend[c][k] || 0}</b>`).join(' · ')}</td></tr>`).join('')}</table>` : '') +
      `<h2 style="margin-top:22px">${t('mgmtFb')}</h2>` + ((r.mgmt || []).length ? `<table class="table"><tr><th>${t('certDate')}</th><th>${t('company')}</th><th>${t('mg_name')}</th><th>${t('mg_sA')}</th><th>${t('mg_sB')}</th><th>${t('fbRec')}</th><th>${t('fbAnswers')}</th></tr>` +
        r.mgmt.map(x => { const a = x.answers || {}, av = ks => { const v = ks.map(k => Number(a[k])).filter(Boolean); return v.length ? (v.reduce((s, y) => s + y, 0) / v.length).toFixed(1) : '—'; };
          return `<tr><td>${fd(x.time)}</td><td>${esc(x.company)}</td><td>${esc(x.name)}<div class="hint">${esc(x.title || '')}</div></td><td class="mono">${av(['a1', 'a2', 'a3', 'a4', 'a5'])}/5</td><td class="mono">${av(['b1', 'b2', 'b3', 'b4', 'b5'])}/4</td><td>${a.rec ? esc(t('mrec_' + a.rec)) : '—'}</td><td class="hint" style="max-width:360px">${esc([a.strengths, a.improve, a.topics].filter(Boolean).join(' · '))}</td></tr>`; }).join('') + `</table>` : `<p class="hint">${t('noMgmt')}</p>`);
    const csv = $('#csv');
    if (csv) csv.onclick = () => {
      const rows = [['time', 'name', 'email', 'company', 'course', 'group', 'trainerName', 'content', 'trainer', 'overall'].concat(CK, TK, ['rec', 'co1', 'co2', 'co3', 'co4', 'to1', 'to2', 'to3'])]
        .concat(r.feedback.map(f => { let a = {}; try { a = JSON.parse(f.answers || '{}'); } catch (e) {} return [f.time, f.name, f.email, f.company, f.course, f.group, f.trainerName, f.content, f.trainer, f.overall].concat(CK.concat(TK, ['rec', 'co1', 'co2', 'co3', 'co4', 'to1', 'to2', 'to3']).map(k => a[k] == null ? '' : a[k])); }));
      C().downloadCsv(rows, `INOVEX_Academy_feedback_${today()}.csv`);
    };
  }

  /* ---------------------------------------------------------------- admin: request page (whole workflow) */
  async function request(ref) {
    const { view, msgBox, dialog, busy, errText } = C();
    view(`<p>${t('loading')}</p>`);
    const [d, sinfo] = await Promise.all([api('adminRequest', { ref: ref }), api('adminSalesInfo').catch(() => ({ on: false }))]);
    const a = d.request, reg = d.registration, g = d.group, st = stageKey(a.stage), si = STAGES.indexOf(st);
    let quote = null; try { quote = a.quoteData ? JSON.parse(a.quoteData) : null; } catch (e) {}
    const reload = m => { if (m) flash(m); request(ref); };
    const kv = (k, v) => v === '' || v == null ? '' : `<div class="okv"><span>${esc(k)}</span><b>${v}</b></div>`;
    const link = (u, l) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(l || t('viewFile'))}</a>` : '';
    const step = (n, key, title, done, body, locked) => `<section class="card wstep ${done ? 'done' : ''} ${locked ? 'locked' : ''}" id="w_${key}"><h2><span class="wn">${done ? '✓' : n}</span>${esc(title)}</h2>${body}</section>`;
    const seats0 = a.invSeats || a.poSeats || (reg && reg.trainees) || a.trainees || '';
    const course0 = a.course || (reg && reg.course) || 'PC-101';
    const lines = quote && quote.items && quote.items.length ? quote.items : [{ desc: t('q_def'), descAr: I18N.ar.q_def, course: course0, qty: Number(seats0) || 1, price: (d.prices || {})[course0] || '' }];
    const qForm = `<form id="qf"><table class="table qt"><tr><th>${t('q_desc')}</th><th>${t('q_descAr')}</th><th>${t('q_qty')}</th><th>${t('q_price')}</th><th>${t('q_lineTotal')}</th><th></th></tr>
      <tbody id="ql">${lines.map(l => qLine(l)).join('')}</tbody></table><button type="button" class="btn small ghost" id="qadd">＋ ${t('q_addLine')}</button>
      <div class="grid4"><label class="field"><span>${t('q_discount')}</span><input name="discount" type="number" min="0" step="0.01" value="${quote ? quote.discount : 0}"></label>
      <label class="field"><span>${t('q_vat')}</span><input name="vatPct" type="number" min="0" max="100" step="0.01" value="${quote ? quote.vatPct : 15}"></label>
      <label class="field"><span>${t('q_valid')}</span><input name="validDays" type="number" min="1" max="180" value="${quote ? quote.validDays : 30}"></label>
      <label class="field"><span>${t('q_attn')}</span><input name="attn" value="${esc(quote ? quote.attn : (reg ? reg.managerName : a.contact) || '')}"></label></div>
      <div class="grid2"><label class="field"><span>${t('q_notes')}</span><textarea name="notes" rows="2">${esc(quote ? quote.notes : d.seller.terms || '')}</textarea></label>
      <label class="field"><span>${t('q_notesAr')}</span><textarea name="notesAr" rows="2" dir="rtl">${esc(quote ? quote.notesAr : d.seller.termsAr || '')}</textarea></label></div>
      <div class="qtot" id="qtot"></div>
      <div class="acts"><button type="button" class="btn small ghost" id="qpv">${t('q_preview')}</button> <button class="btn small dark" data-send="0">${t('q_save')}</button> <button class="btn small gold" data-send="1">${t('q_send')}</button></div></form>
      ${a.salesDealId ? `<p class="hint">${esc(t('salesQuote'))}</p>` : ''}${a.quoteNo ? `<p class="hint">${t('q_no')}: <b class="mono">${esc(a.quoteNo)}</b> · ${fd(a.quoteDate)} ${link(a.quoteUrl)} ${a.quoteSentAt ? ` · ✉ ${fd(a.quoteSentAt)}` : ''}</p>` : ''}`;
    const sf = (id, fields, label, locked) => `<form id="${id}" class="grid4">${fields.map(f => `<label class="field"><span>${esc(f[1])}</span><input name="${f[0]}" type="${f[2] || 'text'}" value="${esc(f[3] == null ? '' : f[3])}" ${f[2] === 'file' ? 'accept="application/pdf,image/*"' : ''} ${locked ? 'disabled' : ''}></label>`).join('')}<div class="acts" style="align-self:end"><button class="btn small gold" ${locked ? 'disabled' : ''}>${esc(label)}</button></div></form>`;
    const lastSug = addD(today(), 7);
    const openForm = g ? `<div class="msg ok"><b>✓ ${t('opened')}</b> — <a href="#/admin-group/${encodeURIComponent(g.id)}">${esc(g.name)}</a> · ${g.members} ${t('trainees')}<br>${t('windows', { a: g.assessFrom, b: g.assessTo, c: g.accessTo, d: g.mgmtDay })}</div>`
      : `<p class="hint">${esc(t('open_D'))}</p><form id="of" class="grid4">
      <label class="field"><span>${t('courses')}</span><select name="course" class="sel">${(d.courses || ['PC-101']).map(c => `<option ${c === course0 ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
      <label class="field"><span>${t('startDate')}</span><input name="startDate" type="date" value="${addD(lastSug, -2)}"></label>
      <label class="field"><span>${t('lastDay')}</span><input name="lastDay" type="date" value="${lastSug}"></label>
      <label class="field"><span>${t('seats')}</span><input name="seats" type="number" min="1" value="${esc(seats0)}"></label>
      <label class="field"><span>${t('codeMode')}</span><select name="codeMode" class="sel"><option value="shared">${t('cm_shared')}</option><option value="perSeat">${t('cm_perSeat')}</option></select></label>
      <label class="field"><span>${t('audience')}</span><select name="audience" class="sel">${['all', 'trainees', 'management'].map(k => `<option value="${k}">${t('au_' + k)}</option>`).join('')}</select></label>
      <label class="field"><span>${t('trainersF')}</span><input name="trainers" dir="ltr" list="trl"><datalist id="trl">${(d.trainersKnown || []).map(x => `<option value="${esc(x)}">`).join('')}</datalist></label>
      <label class="field"><span>${t('trainerName')}</span><input name="trainerName"></label>
      <label class="field"><span>${t('dayStart')}</span><input name="dayStart" type="time"></label><label class="field"><span>${t('dayEnd')}</span><input name="dayEnd" type="time"></label>
      <label class="field"><span>${t('location')}</span><input name="location" value="${esc(reg ? reg.location : '')}"></label>
      <label class="check"><input type="checkbox" name="notify" checked> <span>${t('notifyMgr')}</span></label>
      <p class="hint wide" id="ofw"></p><div class="acts wide"><button class="btn gold" ${a.receiptNo ? '' : 'disabled'}>${t('openBtn')}</button></div></form>`;
    view(`${msgBox()}<div class="crumbs"><a href="#/admin/pipeline">${t('pipelineTab')}</a> / ${esc(a.ref)}</div>
      <div class="toolbar"><div style="flex:1"><h1 style="margin:0">${esc(a.company || a.ref)}</h1><p class="hint" style="margin:4px 0 0"><span class="mono">${esc(a.ref)}</span> · ${fd(a.time)} · ${esc(a.contact || '')} · <span class="mono">${esc(a.email || '')}</span> · ${esc(a.phone || '')}</p></div>
      <button class="btn small ghost" id="redit">${t('editData')}</button></div>
      ${sinfo.on ? `<section class="card wstep" id="w_sales"><h2><span class="wn">S</span>${esc(t('salesT'))}</h2>${a.salesDealId
        ? `<div class="okvs"><div class="okv"><span>${t('salesRfq')}</span><b class="mono">${esc(a.salesRfq)}</b></div><div class="okv"><span>${t('salesEng')}</span><b>${esc(((sinfo.engineers || []).find(x => x.code === a.salesOwner) || {}).name || a.salesOwner)} <span class="mono hint">${esc(a.salesOwner)}</span></b></div>
          <div class="okv"><span>${t('salesSynced')}</span><b>${a.salesSyncAt ? fd(a.salesSyncAt) : '—'}</b></div></div><p class="hint">${esc(t('salesD'))}</p><button class="btn small ghost" id="ssync">${t('salesSync')}</button>`
        : `<p class="hint">${esc(t('salesNew'))}</p><form id="sof" class="grid4"><label class="field"><span>${t('salesEng')}</span><select name="owner" class="sel"><option value=""></option>${(sinfo.engineers || []).map(x => `<option value="${esc(x.code)}" ${x.code === a.salesOwner ? 'selected' : ''}>${esc(x.name)} · ${esc(x.code)}</option>`).join('')}</select></label><div class="acts" style="align-self:end"><button class="btn small gold">${t('salesCreate')}</button></div></form>`}
        ${a.salesNote ? `<div class="msg err">${esc(C().errText(new Error(a.salesNote)))}</div>` : ''}</section>` : ''}
      <div class="wsteps">${STAGES.map((s, i) => `<span class="${i < si ? 'done' : i === si ? 'now' : ''}">${esc(t('st_' + s))}</span>`).join('')}</div>
      ${step(1, 'reg', t('regT'), !!reg, reg ? `<div class="okvs">${kv(t('company'), esc(reg.company))}${kv('Manager', esc(reg.managerName) + ' · <span class="mono">' + esc(reg.managerEmail) + '</span>')}${kv(t('courses'), esc(reg.course))}${kv(t('trainees'), esc(reg.trainees))}${kv(t('location'), esc(reg.location))}${kv('CR', esc(reg.crNo))}</div><button class="btn small ghost" id="regb">${t('regEdit')}</button>`
        : `<p class="hint">${t('regEdit')}: <a href="${esc(d.regLink)}" target="_blank">${esc(d.regLink)}</a></p><button class="btn small gold" id="regb">${t('regEdit')}</button>`)}
      ${step(2, 'quote', t('q_title'), !!a.quoteNo, qForm)}
      ${step(3, 'po', t('po_t'), !!a.poNo, sf('pof', [['poNo', 'PO no.', 'text', a.poNo], ['poDate', t('certDate'), 'date', d10(a.poDate)], ['poAmount', t('rc_amount'), 'number', a.poAmount], ['poSeats', t('seats'), 'number', a.poSeats || seats0], ['pdf', t('file'), 'file']], t('save')) + (a.poPdf ? `<p>${link(a.poPdf)}</p>` : ''))}
      ${step(4, 'inv', t('inv_t'), !!a.invNo, sf('invf', [['invNo', t('inv_no'), 'text', a.invNo], ['invDate', t('certDate'), 'date', d10(a.invDate)], ['invAmount', t('rc_amount'), 'number', a.invAmount], ['invSeats', t('seats'), 'number', a.invSeats || a.poSeats || seats0], ['pdf', t('file'), 'file']], t('save'), !a.poNo) + (a.invPdf ? `<p>${link(a.invPdf)}</p>` : '') + (a.wmsStatus ? `<p class="hint">WMS: ${esc(a.wmsStatus)}</p>` : ''), !a.poNo)}
      ${step(5, 'rc', t('rc_t'), !!a.receiptNo, sf('rcf', [['receiptNo', t('rc_no'), 'text', a.receiptNo], ['receiptDate', t('rc_date'), 'date', d10(a.receiptDate)], ['receiptAmount', t('rc_amount'), 'number', a.receiptAmount], ['pdf', t('file'), 'file']], t('save'), !a.invNo) + (a.receiptPdf ? `<p>${link(a.receiptPdf)}</p>` : ''), !a.invNo)}
      ${step(6, 'open', t('open_t'), !!g, openForm, !a.receiptNo)}
      <p class="hint"><a href="#/admin-req-classic/${encodeURIComponent(a.ref)}">${t('classic')}</a></p>`);
    // sales link
    const sof = $('#sof');
    if (sof) sof.onsubmit = async e => { e.preventDefault(); const b = sof.querySelector('button'); if (!sof.elements.owner.value) return; busy(b, true); try { await api('adminSetSalesOwner', { ref: a.ref, owner: sof.elements.owner.value }); reload(t('saved')); } catch (x) { toast(errText(x)); busy(b, false); } };
    const ssync = $('#ssync');
    if (ssync) ssync.onclick = async () => { busy(ssync, true); try { await api('adminSalesSync', { ref: a.ref }); reload(t('saved')); } catch (x) { toast(errText(x)); busy(ssync, false); } };
    // quotation
    const qtot = () => {
      const f = $('#qf'); let sub = 0;
      $$('#ql tr', f).forEach(r => { const q = Number($('[name=qty]', r).value) || 0, p = Number($('[name=price]', r).value) || 0; $('.lt', r).textContent = money(q * p); sub += q * p; });
      const disc = Math.min(sub, Number(f.elements.discount.value) || 0), net = sub - disc, vat = net * (Number(f.elements.vatPct.value) || 0) / 100;
      $('#qtot').innerHTML = `${t('q_sub')} <b class="mono">${money(sub)}</b> · ${t('q_discount')} <b class="mono">${money(disc)}</b> · ${t('q_net')} <b class="mono">${money(net)}</b> · VAT <b class="mono">${money(vat)}</b> · ${t('q_total')} <b class="mono big">${money(net + vat)}</b>`;
    };
    const bindLines = () => { $$('#ql [data-qrm]').forEach(b => b.onclick = () => { b.closest('tr').remove(); qtot(); }); $$('#qf input').forEach(i => i.oninput = qtot); };
    $('#qadd').onclick = () => { $('#ql').insertAdjacentHTML('beforeend', qLine({ qty: 1 })); bindLines(); qtot(); };
    bindLines(); qtot();
    const qData = () => {
      const f = $('#qf');
      return { items: $$('#ql tr').map(r => ({ desc: $('[name=desc]', r).value, descAr: $('[name=descAr]', r).value, qty: Number($('[name=qty]', r).value) || 0, price: Number($('[name=price]', r).value) || 0, course: course0 })).filter(x => x.desc && x.qty > 0),
        discount: Number(f.elements.discount.value) || 0, vatPct: f.elements.vatPct.value, validDays: Number(f.elements.validDays.value) || 30, attn: f.elements.attn.value, notes: f.elements.notes.value, notesAr: f.elements.notesAr.value };
    };
    const calc = q => { const sub = q.items.reduce((s, x) => s + x.qty * x.price, 0), disc = Math.min(sub, q.discount), net = sub - disc, vp = q.vatPct === '' ? 15 : Number(q.vatPct), vat = Math.round(net * vp) / 100; return Object.assign({}, q, { subtotal: sub, discount: disc, net, vatPct: vp, vat, total: Math.round((net + vat) * 100) / 100 }); };
    $('#qpv').onclick = async e => { busy(e.target, true); try { const pdf = await quotePdf(calc(qData()), a, reg, d.seller, a.quoteNo || 'DRAFT'); window.open(pdf.output('bloburl'), '_blank'); } catch (x) { toast(errText(x)); } busy(e.target, false); };
    $$('#qf [data-send]').forEach(b => b.onclick = async e => {
      e.preventDefault(); busy(b, true);
      try {
        const q = qData(); if (!q.items.length) throw new Error('missing_fields:items');
        const r1 = await api('adminSaveQuote', { ref: a.ref, quote: q });   // gets the number
        const pdf = await quotePdf(r1.quote, r1.request, reg, d.seller, r1.request.quoteNo);
        const data = pdf.output('datauristring').split(',')[1];
        const r2 = await api('adminSaveQuote', { ref: a.ref, quote: q, pdf: { data, type: 'application/pdf' }, send: b.dataset.send === '1' });
        reload(r2.sent ? t('q_sentTo') + ' ' + r2.sent : t('saved'));
      } catch (x) { toast(errText(x)); busy(b, false); }
    });
    // PO / invoice / receipt
    const sub = (id, action, nums) => { const f = $('#' + id); if (!f) return; f.onsubmit = async e => {
      e.preventDefault(); const b = f.querySelector('button'); busy(b, true);
      try { const o = { ref: a.ref }; $$('input', f).forEach(i => { if (i.type === 'file') return; o[i.name] = i.value; }); const fi = f.querySelector('input[type=file]'); if (fi && fi.files[0]) o.pdf = await fileObj(fi.files[0]); await api(action, o); reload(t('saved')); }
      catch (x) { toast(errText(x)); busy(b, false); } }; };
    sub('pof', 'adminPO'); sub('invf', 'adminInvoice'); sub('rcf', 'adminReceipt');
    // open the course
    const of = $('#of');
    if (of) {
      const win = () => { const l = of.elements.lastDay.value; $('#ofw').textContent = l ? t('windows', { a: l, b: addD(l, 6), c: addD(l, 29), d: addD(l, 28) }) : ''; };
      of.elements.lastDay.oninput = win; win();
      of.onsubmit = async e => {
        e.preventDefault(); const b = of.querySelector('button.gold'); busy(b, true);
        const o = { ref: a.ref }; $$('input,select', of).forEach(i => o[i.name] = i.type === 'checkbox' ? i.checked : i.value);
        try { const r = await api('adminOpenCourse', o); flash(t('opened') + (r.notified ? ' · ' + r.notified : '')); C().go('/admin-group/' + encodeURIComponent(r.group)); }
        catch (x) { toast(errText(x)); busy(b, false); }
      };
    }
    // registration + manual edit
    $('#regb').onclick = async () => {
      const R = ['company', 'country', 'city', 'address', 'companyEmail', 'companyPhone', 'managerName', 'managerTitle', 'managerEmail', 'managerMobile', 'course', 'trainees', 'preferredDates', 'location', 'crNo'];
      const v0 = reg || d.prefill || {};
      const v = await dialog(t('regEdit'), R.map(k => ({ name: k, label: regLabel(k), value: v0[k] || (k === 'course' ? course0 : ''), type: /Email/.test(k) ? 'email' : k === 'trainees' ? 'number' : 'text' })),
        { submit: v => api('adminRegister', Object.assign({ ref: a.ref }, v)) });
      if (v) reload(t('saved'));
    };
    $('#redit').onclick = async () => {
      const F = [['company', t('company')], ['contact', 'Contact'], ['email', t('email'), 'email'], ['phone', 'Phone'], ['trainees', t('trainees'), 'number'], ['course', t('courses')], ['quoteNo', t('q_no')], ['quoteDate', t('q_no') + ' — ' + t('certDate'), 'date'],
        ['poNo', 'PO no.'], ['poDate', 'PO ' + t('certDate'), 'date'], ['poAmount', 'PO ' + t('rc_amount'), 'number'], ['poSeats', 'PO ' + t('seats'), 'number'], ['invNo', t('inv_no')], ['invDate', t('inv_no') + ' — ' + t('certDate'), 'date'], ['invAmount', t('rc_amount'), 'number'], ['invSeats', t('seats'), 'number'],
        ['receiptNo', t('rc_no')], ['receiptDate', t('rc_date'), 'date'], ['receiptAmount', t('rc_amount'), 'number'], ['note', 'Note']];
      const v = await dialog(t('editData') + ' — ' + a.ref, F.map(f => ({ name: f[0], label: f[1], type: f[2] || 'text', value: f[2] === 'date' ? d10(a[f[0]]) : a[f[0]] })).concat([{ name: 'reason', label: t('reasonF'), type: 'textarea' }]),
        { submit: v => { const fields = {}; F.forEach(f => { const old = f[2] === 'date' ? d10(a[f[0]]) : String(a[f[0]] == null ? '' : a[f[0]]); if (String(v[f[0]]) !== old) fields[f[0]] = v[f[0]]; }); return api('adminSaveRequest', { ref: a.ref, fields, reason: v.reason }); } });
      if (v) reload(t('saved'));
    };
  }
  function qLine(l) {
    return `<tr><td><input name="desc" value="${esc(l.desc || '')}"></td><td><input name="descAr" dir="rtl" value="${esc(l.descAr || '')}"></td><td><input name="qty" type="number" min="0" step="1" value="${esc(l.qty == null ? 1 : l.qty)}" style="width:70px"></td>
      <td><input name="price" type="number" min="0" step="0.01" value="${esc(l.price == null ? '' : l.price)}" style="width:110px"></td><td class="mono lt"></td><td><button type="button" class="btn small ghost" data-qrm>✕</button></td></tr>`;
  }
  async function quotePdf(q, a, reg, s, no) {
    await C().pdfLibs();
    const off = $('#offscreen'), date = a.quoteDate ? new Date(a.quoteDate) : new Date(), until = new Date(date.getTime() + (q.validDays || 30) * 864e5);
    const f = d => d.toISOString().slice(0, 10);
    const to = reg || {};
    off.innerHTML = `<div class="qpage" id="qp"><div class="qh"><img src="/img/inovex.png" alt=""><div class="qhr"><b>QUOTATION</b><b dir="rtl">عرض سعر</b><span class="mono">${esc(no)}</span></div></div>
      <div class="qmeta"><div><span>Date / التاريخ</span><b class="mono">${f(date)}</b></div><div><span>Valid until / ساري حتى</span><b class="mono">${f(until)}</b></div><div><span>Request / الطلب</span><b class="mono">${esc(a.ref)}</b></div></div>
      <div class="qparties"><div><span>From / من</span><b>${esc(s.name)}</b><b dir="rtl">${esc(s.nameAr)}</b><i>${esc(s.address)}</i><i dir="rtl">${esc(s.addressAr)}</i><i>${esc(s.phone)} · ${esc(s.email)} · ${esc(s.web)}</i>${s.vatNo ? `<i>VAT / الرقم الضريبي: ${esc(s.vatNo)}</i>` : ''}${s.crNo ? `<i>CR / السجل التجاري: ${esc(s.crNo)}</i>` : ''}</div>
        <div><span>To / إلى</span><b>${esc(to.company || a.company || '')}</b>${q.attn ? `<i>Attn / عناية: ${esc(q.attn)}</i>` : ''}<i>${esc([to.address, to.city, to.country].filter(Boolean).join(', '))}</i><i>${esc(to.managerEmail || a.email || '')} · ${esc(to.managerMobile || a.phone || '')}</i>${to.crNo ? `<i>CR: ${esc(to.crNo)}</i>` : ''}</div></div>
      <table class="qtab"><tr><th>#</th><th>Description / الوصف</th><th>Qty<br>الكمية</th><th>Unit price<br>سعر الوحدة</th><th>Amount<br>المبلغ</th></tr>
      ${q.items.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.desc)}${x.descAr ? `<div dir="rtl">${esc(x.descAr)}</div>` : ''}</td><td class="n">${x.qty}</td><td class="n">${money(x.price)}</td><td class="n">${money(x.qty * x.price)}</td></tr>`).join('')}</table>
      <table class="qsum"><tr><td>Subtotal / المجموع</td><td class="n">${money(q.subtotal)}</td></tr>${q.discount ? `<tr><td>Discount / الخصم</td><td class="n">- ${money(q.discount)}</td></tr><tr><td>Net / الصافي</td><td class="n">${money(q.net)}</td></tr>` : ''}
        <tr><td>VAT ${q.vatPct}% / ضريبة القيمة المضافة</td><td class="n">${money(q.vat)}</td></tr><tr class="tot"><td>Total SAR / الإجمالي بالريال</td><td class="n">${money(q.total)}</td></tr></table>
      ${q.notes || q.notesAr ? `<div class="qnotes"><div>${esc(q.notes || '')}</div><div dir="rtl">${esc(q.notesAr || '')}</div></div>` : ''}
      ${s.bank || s.iban ? `<div class="qbank">Bank / البنك: <b>${esc(s.bank)}</b> · IBAN: <b class="mono">${esc(s.iban)}</b> · ${esc(s.name)}</div>` : ''}
      <div class="qfoot">INOVEX Academy · Authorised by WAGNER Group · In association with Al Qemma Training Institute · academy.inovex-group.com</div></div>`;
    try {
      await Promise.all([...off.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
      const c = await C().snap($('#qp'));
      const pdf = new jspdf.jsPDF({ unit: 'mm', format: 'a4' });
      pdf.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, Math.min(297, 210 * c.height / c.width));
      return pdf;
    } finally { off.innerHTML = ''; }
  }

  /* ---------------------------------------------------------------- course page (admin + trainer): plan, codes, emails, import, overrides */
  async function readTrainees(file) {
    const name = file.name.toLowerCase();
    if (/\.(xlsx|xls|csv)$/.test(name)) return C().excelRows(file);
    let text = '';
    if (/\.docx$/.test(name)) { await lib('mammoth'); text = (await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value; }
    else if (/\.pdf$/.test(name)) {
      await lib('pdfjs'); pdfjsLib.GlobalWorkerOptions.workerSrc = EXTRA.pdfworker;
      const doc = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
      for (let p = 1; p <= doc.numPages; p++) {
        const c = await (await doc.getPage(p)).getTextContent(), lines = {};
        c.items.forEach(it => { const y = Math.round(it.transform[5]); (lines[y] = lines[y] || []).push(it); });
        text += Object.keys(lines).sort((x, y) => y - x).map(y => lines[y].sort((u, v) => u.transform[4] - v.transform[4]).map(i => i.str).join(' ')).join('\n') + '\n';
      }
    } else text = await file.text();
    return parseList(text);
  }
  function parseList(text) {
    const out = [], seen = {};
    String(text).split(/\r?\n/).forEach(line => {
      const m = line.match(/[\w.+'-]+@[\w-]+(\.[\w-]+)+/);
      if (!m) return;
      const email = m[0].toLowerCase(); if (seen[email]) return; seen[email] = 1;
      const name = line.replace(m[0], ' ').replace(/^\s*\d+[.)-]?\s+/, '').replace(/[|,;\t:]+/g, ' ').replace(/\s+/g, ' ').trim();
      out.push({ name: name, email: email });
    });
    return out;
  }
  function groupPanel(d, reload, el) {
    const g = d.group, S = C().S, admin = S.user && S.user.admin, { dialog, busy, errText } = C();
    if (!admin) $$('#ged,#gdel,#sadd,#madd,[data-sed],[data-sdel],[data-mrm],[data-ovon],[data-ovoff],[data-dates]').forEach(x => x.remove());
    if (!admin) { const cr = $('.crumbs'); if (cr) cr.innerHTML = `<a href="#/trainer">${t('trainerNav')}</a> / ${esc(g.id)}`; }
    if (!el) return;
    const flags = [['openSentAt', 'fl_open'], ['remindSentAt', 'fl_remind'], ['resultsSentAt', 'fl_results'], ['mgmtSentAt', 'fl_mgmt']].map(f => `<span class="pill ${g[f[0]] ? 'ok' : ''}">${g[f[0]] ? '✓' : '○'} ${t(f[1])}</span>`).join(' ');
    const ci = d.companyInfo;
    el.innerHTML = (g.flow ? `<section class="card" style="margin:16px 0"><div class="toolbar"><h2 style="margin:0;flex:1">${t('flowT')}</h2>${admin ? `<button class="btn small ghost" id="fpe">${t('editPlan')}</button>` : ''}</div>
      <div class="okvs"><div class="okv"><span>${t('startDate')} – ${t('lastDay')}</span><b class="mono">${g.startDate} → ${g.lastDay}</b></div><div class="okv"><span>${t('assessWin')}</span><b class="mono">${g.assessFrom} → ${g.assessTo}</b></div>
      <div class="okv"><span>${t('accessUntil')}</span><b class="mono">${g.accessTo}</b></div><div class="okv"><span>${t('mgmtDay')}</span><b class="mono">${g.mgmtDay}</b></div>
      <div class="okv"><span>${t('audience')}</span><b>${t('au_' + (g.audience || 'all'))}</b></div><div class="okv"><span>${t('trainer')}</span><b class="mono">${esc(g.trainers || '—')}</b></div>
      ${g.ref ? `<div class="okv"><span>${t('requestRef')}</span><b class="mono">${admin ? `<a href="#/admin-req/${encodeURIComponent(g.ref)}">${esc(g.ref)}</a>` : esc(g.ref)}</b></div>` : ''}<div class="okv"><span>${t('codeMode')}</span><b>${g.codeMode ? t('cm_' + g.codeMode) : '—'}</b></div></div>
      <p>${t('sentFlags')}: ${flags}</p>
      ${admin && d.codes && d.codes.length ? `<details><summary>${t('codesT')} (${d.codes.length})</summary><table class="table"><tr><th>${t('accessCode')}</th><th>${t('seats')}</th><th></th></tr>${d.codes.map(c => `<tr><td class="mono">${esc(c.code)} <button class="btn small ghost" data-cp="${esc(c.code)}">${t('copy')}</button></td><td class="mono">${c.used}/${c.seats}</td><td class="hint mono">${esc(c.redeemedBy)}</td></tr>`).join('')}</table></details>` : ''}
      ${admin && ci ? `<details><summary>${t('companyInfo')}</summary><div class="okvs">${['company', 'managerName', 'managerTitle', 'managerEmail', 'managerMobile', 'companyEmail', 'companyPhone', 'city', 'address', 'crNo'].filter(k => ci[k]).map(k => `<div class="okv"><span>${esc(regLabel(k))}</span><b>${esc(ci[k])}</b></div>`).join('')}</div></details>` : ''}
      ${admin ? `<details><summary>${t('mgmtFb')} (${(d.mgmt || []).length})</summary>${(d.mgmt || []).length ? d.mgmt.map(m => `<p><b>${esc(m.name)}</b> ${esc(m.title || '')} · ${fd(m.time)} · ${m.answers.rec ? esc(t('mrec_' + m.answers.rec)) : ''}<br><span class="hint">${esc([m.answers.strengths, m.answers.improve, m.answers.topics].filter(Boolean).join(' · '))}</span></p>`).join('') : `<p class="hint">${t('noMgmt')}</p>`}</details>` : ''}
      </section>` : '') +
      (admin ? `<div class="toolbar ops-acts"><button class="btn small gold" id="fadd">＋ ${t('addOne')}</button> <button class="btn small ghost" id="fimp">${t('importT')}</button> <button class="btn small ghost" id="ftpl">${t('template')}</button>
        <button class="btn small ghost" id="fres">${t('sendResults')}</button> <button class="btn small ghost" id="fdet">${t('sendDetailed')}</button> <button class="btn small ghost" id="fmg">${t('sendMgmt')}</button> <button class="btn small ghost" id="fml">${t('mgmtLink')}</button></div>` : '');
    // per-member: certificate state + override
    $$('table.table tr').forEach(tr => {
      const em = tr.querySelector('.hint.mono'); if (!em) return;
      const m = d.members.find(x => x.email === em.textContent.trim()); if (!m) return;
      const cell = tr.querySelector('td.acts'); if (!cell) return;
      if (m.certMailed) cell.insertAdjacentHTML('afterbegin', `<span class="pill ok" title="${esc(m.certMailed)}">✉ ${t('certSent')}</span> `);
      if (admin) cell.insertAdjacentHTML('beforeend', ` <button class="btn small ghost" data-force="${esc(m.email)}">${t('forceCert')}</button>`);
    });
    $$('[data-cp]').forEach(b => b.onclick = () => copy(b.dataset.cp));
    $$('[data-force]').forEach(b => b.onclick = async () => {
      const m = d.members.find(x => x.email === b.dataset.force);
      const v = await dialog(t('forceCert') + ' — ' + m.name, [{ name: 'type', label: t('certType'), type: 'select', value: 'Completion', options: [['Completion', 'Completion'], ['Attendance', 'Attendance'], ['Qualification', 'Qualification']] }, { name: 'reason', label: t('reasonF'), type: 'textarea' }],
        { text: t('forceCertD'), submit: v => api('adminForceCert', { email: m.email, course: g.course, type: v.type, reason: v.reason }) });
      if (v) reload(t('certSent'));
    });
    const fpe = $('#fpe');
    if (fpe) fpe.onclick = async () => {
      const v = await dialog(t('editPlan'), [{ name: 'startDate', label: t('startDate'), type: 'date', value: g.startDate }, { name: 'lastDay', label: t('lastDay'), type: 'date', value: g.lastDay },
        { name: 'audience', label: t('audience'), type: 'select', value: g.audience || 'all', options: ['all', 'trainees', 'management'].map(k => [k, t('au_' + k)]) }, { name: 'trainers', label: t('trainersF'), value: g.trainers, ltr: true },
        { name: 'location', label: t('location'), value: g.location }, { name: 'reason', label: t('reasonF'), type: 'textarea' }], { submit: v => api('adminSaveFlow', Object.assign({ id: g.id }, v)) });
      if (v) reload(t('saved'));
    };
    const addList = async list => {
      if (!list.length) return toast(t('importNone'));
      const ok = await dialog(t('importT'), [], { text: t('importFound', { n: list.length }) + '\n' + list.slice(0, 30).map(x => `${x.name || '—'} <${x.email}>`).join('\n') + (list.length > 30 ? '\n…' : ''), ok: t('addOne') });
      if (!ok) return;
      try { const r = await api('managerAddTrainees', { company: g.company, trainees: list }); reload(`${t('saved')} · +${r.added.length}${r.skipped.length ? ' · ' + r.skipped.length + ' ↺' : ''}`); }
      catch (x) { toast(errText(x)); }
    };
    const fadd = $('#fadd');
    if (fadd) fadd.onclick = async () => { const v = await dialog(t('addOne'), [{ name: 'list', label: t('addOneD'), type: 'textarea', max: 20000 }], {}); if (v) addList(parseList(v.list.split(/\n/).map(l => l.replace(/^(.*?)[,;\t]\s*(\S+@\S+)/, '$1 $2')).join('\n'))); };
    const fimp = $('#fimp');
    if (fimp) fimp.onclick = async () => { const f = await fileInput('.xlsx,.xls,.csv,.docx,.pdf,.txt'); if (!f) return; try { addList(await readTrainees(f)); } catch (x) { toast(errText(x)); } };
    const ftpl = $('#ftpl'); if (ftpl) ftpl.onclick = () => C().excelTemplate();
    const send = async (b, detailed) => {
      const v = await dialog(detailed ? t('sendDetailed') : t('sendResults'), [{ name: 'to', label: t('sendTo'), type: 'email', ltr: true }], { submit: v => api('adminSendResults', { id: g.id, detailed: detailed, to: v.to }) });
      if (v) reload(t('q_sentTo') + ' ' + (v.sent || ''));
    };
    const fres = $('#fres'); if (fres) fres.onclick = e => send(e.target, false);
    const fdet = $('#fdet'); if (fdet) fdet.onclick = e => send(e.target, true);
    const fmg = $('#fmg'); if (fmg) fmg.onclick = async () => { const v = await dialog(t('sendMgmt'), [{ name: 'to', label: t('sendTo'), type: 'email', ltr: true }], { submit: v => api('adminSendMgmt', { id: g.id, to: v.to }) }); if (v) reload(t('q_sentTo') + ' ' + (v.sent || '')); };
    const fml = $('#fml'); if (fml) fml.onclick = async () => { try { const r = await api('adminSendMgmt', { id: g.id, to: C().S.user.email }); copy(r.link); } catch (x) { toast(errText(x)); } };
  }

  /* ---------------------------------------------------------------- trainer home */
  async function trainerHome() {
    const { view } = C();
    view(`<p>${t('loading')}</p>`);
    const r = await api('adminGroups');
    view(`<h1>${t('trainerHomeT')}</h1><p class="hint">${t('trainerHomeD')}</p><div class="cards">${r.groups.map(g => `<section class="card"><h2 style="margin-top:0">${esc(g.name)}</h2>
      <p class="hint">${esc(g.company)} · ${esc(g.course)} · ${g.members} ${t('trainees')} · ${g.from ? fd(g.from) + ' – ' + fd(g.to) : ''}</p>
      <a class="btn small gold" href="#/admin-group/${encodeURIComponent(g.id)}">${t('open')}</a> <a class="btn small ghost" href="#/c/${encodeURIComponent(g.course)}">${t('material')}</a></section>`).join('') || `<p class="hint">${t('noCards')}</p>`}</div>`);
  }

  /* ---------------------------------------------------------------- trainee course banner */
  function courseBanner(id) {
    const f = C().S.flow;
    if (!f || f.course !== id) return '';
    const d = today();
    const msg = f.attempted ? t('flow_done') : d < f.assessFrom ? t('flow_soon', { d: f.assessFrom }) : d <= f.assessTo ? t('flow_open', { d: f.assessTo }) : t('flow_closed', { d: f.assessTo });
    return `<div class="msg ${!f.attempted && d >= f.assessFrom && d <= f.assessTo ? 'ok' : ''}">${esc(msg)} ${esc(t('flow_access', { d: f.accessTo }))}</div>`;
  }

  /* ---------------------------------------------------------------- public certificate PDF */
  async function certPdfButton(r, id, out) {
    if (!r || !r.valid) return;
    const b = document.createElement('button'); b.className = 'btn small gold'; b.style.marginTop = '10px'; b.textContent = t('certPdf');
    out.appendChild(b);
    b.onclick = async () => {
      C().busy(b, true);
      try {
        const p = String(r.percent || '').replace('%', '');
        await C().certificatePdf({ manual: true, name: r.name, courseId: r.course, courseTitle: r.course, type: r.type || 'Completion', date: r.date, score: p && !isNaN(p) ? p + '%' : (r.percent || ''), company: r.company,
          certificateId: id, traineeNo: r.traineeNo, from: r.from, to: r.to, hoursTheory: r.hoursTheory, hoursPractical: r.hoursPractical });
      } catch (e) { toast(C().errText(e)); }
      C().busy(b, false);
    };
  }


  /* ---------------------------------------------------------------- trainer applicants: public assessment link (#/trainer-apply) */
  const TA_KEY = 'ia_tapp';
  const taGet = () => { try { return JSON.parse(localStorage.getItem(TA_KEY) || 'null'); } catch (e) { return null; } };
  const taSet = v => { try { v ? localStorage.setItem(TA_KEY, JSON.stringify(v)) : localStorage.removeItem(TA_KEY); } catch (e) {} };
  const taHead = () => `<div class="ta-head"><img src="/img/inovex.png" alt="INOVEX"><div><div class="ta-t">${esc(t('ta_title'))}</div><div class="hint">${esc(t('ta_sub'))}</div></div></div>`;
  const taErr = (box, e) => { box.innerHTML = `<div class="msg err">${esc(C().errText(e))}</div>`; };
  function trainerApply() {
    const { view, busy } = C();
    const st = taGet();
    if (st && st.id && st.token && st.stage !== 'form') return taIntro(st);
    view(`<div class="card ta">${taHead()}<p>${esc(t('ta_intro'))}</p>
      <div class="ta-rules"><b>${t('ta_rules')}</b><ul><li>${t('ta_r1')}</li><li>${t('ta_r2')}</li><li>${t('ta_r3')}</li><li>${t('ta_r4')}</li></ul></div>
      <div id="tamsg"></div>
      <form id="taf"><label class="field"><span>${t('ta_name')}</span><input name="name" required minlength="3" autocomplete="name"></label>
      <label class="field"><span>${t('email')}</span><input name="email" type="email" required dir="ltr" autocomplete="email"></label>
      <label class="field"><span>${t('ta_mobile')}</span><input name="mobile" type="tel" required dir="ltr" placeholder="+966 5x xxx xxxx" autocomplete="tel"></label>
      <label class="field"><span>${t('ta_cv')}</span><input name="cv" type="file" accept=".pdf,.doc,.docx,image/jpeg,image/png"></label>
      <p class="hint">${t('ta_resumeHint')}</p>
      <button class="btn gold" style="width:100%">${t('ta_send')}</button></form>
      <form id="tac" style="display:none"><p id="tacd"></p><label class="field"><span>${t('code')}</span><input class="code" name="code" inputmode="numeric" maxlength="6" required autocomplete="one-time-code"></label>
      <button class="btn gold" style="width:100%">${t('ta_verify')}</button>
      <div class="links ta-links"><button type="button" class="btn small ghost" id="tares" disabled></button><a href="#" id="tachg">${t('ta_changeEmail')}</a></div></form></div>`);
    let email = '', cd = null;
    const cooldown = () => { let n = 60; const b = $('#tares'); clearInterval(cd);
      const step = () => { if (!$('#tares')) return clearInterval(cd); b.disabled = n > 0; b.textContent = n > 0 ? t('ta_resendIn', { s: n }) : t('ta_resend'); if (n-- <= 0) clearInterval(cd); };
      step(); cd = setInterval(step, 1000); };
    $('#tachg').onclick = ev => { ev.preventDefault(); clearInterval(cd); $('#tac').style.display = 'none'; $('#tac [name=code]').value = ''; $('#tamsg').innerHTML = '';
      const f = $('#taf'); f.style.display = ''; C().busy(f.querySelector('button'), false); f.email.focus(); f.email.select(); };
    $('#tares').onclick = async () => { const b = $('#tares'), box = $('#tamsg'); box.innerHTML = ''; b.disabled = true;
      try { await api('tappResend', { email: email }); box.innerHTML = `<div class="msg ok">${esc(t('ta_resent', { e: '\u0001' })).replace('\u0001', '<bdi dir="ltr">' + esc(email) + '</bdi>')}</div>`; cooldown(); }
      catch (e) { taErr(box, e); b.disabled = false; } };
    $('#taf').onsubmit = async ev => {
      ev.preventDefault(); const f = ev.target, b = f.querySelector('button'), box = $('#tamsg'); box.innerHTML = '';
      const file = f.cv.files[0];
      if (file && file.size > 5 * 1024 * 1024) return taErr(box, new Error('cv_big'));
      busy(b, true);
      try {
        const cv = file ? { name: file.name, type: file.type || (/\.docx$/i.test(file.name) ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : /\.doc$/i.test(file.name) ? 'application/msword' : 'application/pdf'), data: await C().fileB64(file) } : null;
        email = f.email.value.trim();
        await api('tappStart', { name: f.name.value, email: email, mobile: f.mobile.value, cv: cv, lang: C().S.lang });
        f.style.display = 'none'; $('#tac').style.display = ''; $('#tacd').innerHTML = esc(t('ta_codeSent', { e: '\u0001' })).replace('\u0001', '<bdi dir="ltr"><b>' + esc(email) + '</b></bdi>'); $('#tac [name=code]').focus(); cooldown();
      } catch (e) { taErr(box, e); busy(b, false); }
    };
    $('#tac').onsubmit = async ev => {
      ev.preventDefault(); const f = ev.target, b = f.querySelector('button'), box = $('#tamsg'); box.innerHTML = ''; busy(b, true);
      try { const r = await api('tappVerify', { email: email, code: f.code.value }); const v = { id: r.id, token: r.token, name: r.app.name, stage: 'intro' }; taSet(v); taIntro(v, r.app); }
      catch (e) { taErr(box, e); busy(b, false); }
    };
  }
  function taIntro(st, app) {
    const { view, busy } = C();
    const started = app ? app.status === 'started' : st.stage === 'test';
    view(`<div class="card ta">${taHead()}<h2>${t('ta_ready')}</h2><div class="ta-rules"><ul><li>${t('ta_r1')}</li><li>${t('ta_r2')}</li><li>${t('ta_r3')}</li><li>${t('ta_r4')}</li></ul></div>
      <p class="hint">${t('ta_readyD')}</p><div id="tamsg"></div><button class="btn gold" id="tago" style="width:100%">${started ? t('ta_continue') : t('ta_start')}</button>
      <div class="links"><a href="#" id="tanew">${t('back')}</a></div></div>`);
    $('#tanew').onclick = e => { e.preventDefault(); taSet(null); trainerApply(); };
    $('#tago').onclick = async () => {
      const b = $('#tago'); busy(b, true);
      try { const r = await api('tappBegin', { id: st.id, token: st.token }); if (r.done) return taResult(r.app); st.stage = 'test'; taSet(st); taTest(st, r); }
      catch (e) { if (/tapp_invalid/.test(String(e.message || e))) taSet(null); taErr($('#tamsg'), e); busy(b, false); }
    };
  }
  function taTest(st, Q) {
    const { view } = C();
    const items = Q.mcq.map((q, i) => ({ sec: 'A', k: i, q })).concat(Q.scen.map((q, i) => ({ sec: 'B', k: i, q }))).concat(Q.written.map((q, i) => ({ sec: 'C', k: i, q })));
    const saved = (Q.saved && Q.saved.a) || {}, savedW = (Q.saved && Q.saved.w) || {};
    let local = {}; try { local = JSON.parse(localStorage.getItem(TA_KEY + '_' + st.id) || '{}'); } catch (e) {}
    const A = { mcq: (local.a && local.a.mcq) || saved.mcq || [], scen: (local.a && local.a.scen) || saved.scen || [] }, W = Object.assign({}, savedW, local.w || {});
    const skew = Date.now() - new Date(Q.now).getTime(), end = new Date(Q.deadline).getTime() + skew;
    let cur = 0, dirty = false, sending = false, timer = null, saver = null;
    const rtl = C().S.lang === 'ar' || C().S.lang === 'ur';
    const isDone = it => it.sec === 'A' ? A.mcq[it.k] !== undefined && A.mcq[it.k] !== null : it.sec === 'B' ? A.scen[it.k] !== undefined && A.scen[it.k] !== null : !!String(W[it.q.id] || '').trim();
    const keep = () => { dirty = true; try { localStorage.setItem(TA_KEY + '_' + st.id, JSON.stringify({ a: A, w: W })); } catch (e) {} };
    const secTitle = s => t(s === 'A' ? 'ta_partA' : s === 'B' ? 'ta_partB' : 'ta_partC');
    view(`<div class="ta-test protect"><div class="ta-bar"><b id="tatime">60:00</b><span class="hint">${t('ta_left')}</span><span id="tacount" class="hint"></span><span id="tasaved" class="hint"></span><button class="btn small gold" id="tasub">${t('ta_submit')}</button></div>
      <div class="ta-grid" id="tagrid"></div><div class="qcard" id="taq"></div></div>`);
    const grid = () => { $('#tagrid').innerHTML = ['A', 'B', 'C'].map(s => `<div class="ta-gs"><span class="hint">${secTitle(s)}</span><div>${items.map((it, i) => it.sec === s ? `<button data-i="${i}" class="${i === cur ? 'cur' : ''} ${isDone(it) ? 'done' : ''}">${it.k + 1}</button>` : '').join('')}</div></div>`).join('');
      $$('#tagrid [data-i]').forEach(b => b.onclick = () => { cur = Number(b.dataset.i); draw(); });
      const n = items.filter(isDone).length; $('#tacount').textContent = t('ta_answered', { n: n, t: items.length }); };
    const draw = () => {
      const it = items[cur], q = it.q;
      let body;
      if (it.sec === 'C') body = `<div class="qtext">${esc(q.q)}</div><p class="hint">${t('ta_writeHint')}</p><textarea id="taw" rows="9" maxlength="4000" style="width:100%">${esc(W[q.id] || '')}</textarea>`;
      else { const v = it.sec === 'A' ? A.mcq[it.k] : A.scen[it.k];
        body = `<div class="qtext">${esc(q.q)}</div>${q.o.map((o, k) => `<button class="opt ${v === k ? 'sel' : ''}" data-k="${k}"><span class="l">${'ABCD'[k]}</span><span>${esc(o)}</span></button>`).join('')}`; }
      $('#taq').innerHTML = `<div class="qhead"><span>${secTitle(it.sec)} · ${it.k + 1}/${items.filter(x => x.sec === it.sec).length}</span>${it.sec === 'A' ? `<span class="pill">${t('module')} ${q.m}</span>` : ''}</div>${body}
        <div class="qnav"><button class="btn ghost" id="tap" ${cur === 0 ? 'disabled' : ''}>${rtl ? '→' : '←'} ${t('prev')}</button>${cur < items.length - 1 ? `<button class="btn dark" id="tan">${t('next')} ${rtl ? '←' : '→'}</button>` : `<button class="btn gold" id="tafin">${t('ta_submit')}</button>`}</div>`;
      $$('#taq .opt').forEach(b => b.onclick = () => { (it.sec === 'A' ? A.mcq : A.scen)[it.k] = Number(b.dataset.k); keep(); draw(); });
      const ta = $('#taw'); if (ta) ta.oninput = () => { W[q.id] = ta.value; keep(); grid(); };
      $('#tap').onclick = () => { cur--; draw(); };
      if ($('#tan')) $('#tan').onclick = () => { cur++; draw(); };
      if ($('#tafin')) $('#tafin').onclick = () => submit(false);
      grid();
    };
    const save = async () => { if (!dirty || sending) return; dirty = false; try { await api('tappSave', { id: st.id, token: st.token, answers: A, written: W }); $('#tasaved').textContent = '✓ ' + t('ta_saved'); } catch (e) { dirty = true; } };
    const stop = () => { clearInterval(timer); clearInterval(saver); window.removeEventListener('hashchange', stop); };
    const submit = async auto => {
      if (sending) return;
      if (!auto) { const left = items.filter(x => !isDone(x)).length; if (!confirm(left ? t('ta_confirm', { n: left }) : t('ta_confirm0'))) return; }
      sending = true; C().busy($('#tasub'), true);
      for (let i = 0; i < 3; i++) {
        try { const r = await api('tappSubmit', { id: st.id, token: st.token, answers: A, written: W }); stop(); taSet(null); try { localStorage.removeItem(TA_KEY + '_' + st.id); } catch (e) {} return taResult(r.app, auto); }
        catch (e) { if (i === 2) { sending = false; C().busy($('#tasub'), false); toast(C().errText(e)); } else await new Promise(r => setTimeout(r, 2000)); }
      }
    };
    $('#tasub').onclick = () => submit(false);
    const tick = () => { const ms = end - Date.now(), s = Math.max(0, Math.floor(ms / 1000)); const el = $('#tatime'); if (!el) return stop();
      el.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); el.className = s < 300 ? 'low' : '';
      if (ms <= 0) submit(true); };
    timer = setInterval(tick, 1000); saver = setInterval(save, 45000); tick();
    window.addEventListener('hashchange', stop);
    draw();
  }
  function taResult(app, auto) {
    const pass = app.passed === 'YES';
    C().view(`<div class="card ta">${taHead()}${auto ? `<div class="msg">${t('ta_timeUp')}</div>` : ''}<h2>${esc(t('ta_done', { n: app.name }))}</h2>
      <div class="ta-score ${pass ? 'ok' : 'bad'}"><div class="big">${app.score}<small>/${app.total}</small></div><span class="pill ${pass ? 'ok' : 'bad'}">${pass ? t('ta_passed') : t('ta_notPassed')}</span></div>
      <table class="table"><tr><td>${t('ta_scoreA')}</td><td><b>${app.mcq}/${app.mcqTotal}</b> <span class="hint">(≥ ${app.mcqPass})</span></td></tr><tr><td>${t('ta_scoreB')}</td><td><b>${app.scen}/${app.scenTotal}</b> <span class="hint">(≥ ${app.scenPass})</span></td></tr></table>
      <p>${t('ta_doneD')}</p></div>`);
  }

  /* ---------------------------------------------------------------- admin: trainer applicants */

  /* admin actions on one trainer applicant (list row and detail page) */
  const tappDone = x => x.status === 'submitted' || x.status === 'reviewed';
  const tappBtns = x => `<span class="ta-acts"><a class="btn small ghost" href="#/admin-tapp/${encodeURIComponent(x.id)}">${t('tapp_open')}</a>
    <button class="btn small ghost" data-ta="edit" data-id="${esc(x.id)}">✎ ${t('tapp_edit')}</button>
    ${tappDone(x) ? `<button class="btn small ghost" data-ta="result" data-id="${esc(x.id)}">✉ ${t('tapp_sendRes')}</button>` : `<button class="btn small ghost" data-ta="code" data-id="${esc(x.id)}">↻ ${t('tapp_resend')}</button>`}
    <button class="btn small danger" data-ta="del" data-id="${esc(x.id)}">🗑</button></span>`;
  function tappWire(root, list, after) {
    $$('[data-ta]', root).forEach(b => b.onclick = async () => {
      const x = list.find(y => y.id === b.dataset.id); if (!x) return;
      const kind = b.dataset.ta;
      try {
        if (kind === 'edit') {
          const v = await C().dialog(t('tapp_editT'), [{ name: 'name', label: t('ta_name'), value: x.name, required: true }, { name: 'email', label: t('email'), type: 'email', value: x.email, required: true, ltr: true },
            { name: 'mobile', label: t('ta_mobile'), value: x.mobile, required: true, ltr: true }, { name: 'lang', label: t('tapp_resLang'), type: 'select', value: x.lang || 'en', options: [['en', 'English'], ['ar', 'العربية']] }]
            .concat(tappDone(x) ? [] : [{ name: 'resend', type: 'checkbox', label: t('tapp_resendCode'), value: true }]),
            { submit: v => api('adminTappEdit', { id: x.id, name: v.name, email: v.email, mobile: v.mobile, lang: v.lang, resend: !!v.resend && v.email.trim().toLowerCase() !== x.email }) });
          if (v) after(t('saved'));
        } else if (kind === 'code') {
          C().busy(b, true); const r = await api('adminTappResend', { id: x.id }); after(t('tapp_resent', { e: r.email }));
        } else if (kind === 'result') {
          const v = await C().dialog(t('tapp_sendResT') + ' — ' + x.email, [{ name: 'lang', label: t('tapp_resLang'), type: 'select', value: x.lang || 'en', options: [['en', 'English'], ['ar', 'العربية']] },
            { name: 'withWritten', type: 'checkbox', label: t('tapp_withWritten'), value: x.writtenTotal !== null }, { name: 'withDecision', type: 'checkbox', label: t('tapp_withDecision'), value: !!x.decision },
            { name: 'message', label: t('tapp_msg'), type: 'textarea', max: 2000 }],
            { ok: t('tapp_sendRes'), submit: v => api('adminTappSendResult', { id: x.id, lang: v.lang, withWritten: !!v.withWritten, withDecision: !!v.withDecision, message: v.message }) });
          if (v) after(t('tapp_resSent', { e: x.email }));
        } else if (kind === 'del') {
          const reason = prompt(t('tapp_delQ', { n: x.name })); if (!reason) return;
          await api('adminTappDelete', { id: x.id, reason: reason }); after(t('saved'), true);
        }
      } catch (e) { toast(C().errText(e)); C().busy(b, false); }
    });
  }
  async function tappsTab(el) {
    el.innerHTML = t('loading');
    const r = await api('adminTapps'), link = location.origin + '/#/trainer-apply', linkAr = location.origin + '/ar/#/trainer-apply';
    const st = x => `<span class="pill ${x.status === 'submitted' ? 'gold' : x.status === 'reviewed' ? 'ok' : ''}">${esc(t('tapp_status_' + x.status))}</span>`;
    el.innerHTML = `<div class="toolbar" style="flex-wrap:wrap"><b>${t('tapp_link')}:</b> <span class="mono">${esc(link)}</span> <button class="btn small ghost" data-cp="${esc(link)}">${t('tapp_copy')} EN</button> <button class="btn small ghost" data-cp="${esc(linkAr)}">${t('tapp_copy')} AR</button></div>
      ${r.apps.length ? `<table class="table"><tr><th>${t('created')}</th><th>${t('ta_name')}</th><th>${t('status')}</th><th>PC-101</th><th>${t('ta_scoreB')}</th><th>${t('ta_total')}</th><th>${t('tapp_written')}</th><th>${t('tapp_decision')}</th><th>${t('tapp_cv')}</th><th></th></tr>
      ${r.apps.map(x => `<tr><td>${fd(x.time)}</td><td><b>${esc(x.name)}</b><div class="mono hint">${esc(x.email)} · ${esc(x.mobile)}</div></td><td>${st(x)}</td>
        <td>${x.mcq === null ? '—' : `<b>${x.mcq}</b>/${x.mcqTotal}`}</td><td>${x.scen === null ? '—' : `<b>${x.scen}</b>/${x.scenTotal}`}</td>
        <td>${x.score === null ? '—' : `<b>${x.score}</b>/${x.total} <span class="pill ${x.passed === 'YES' ? 'ok' : 'bad'}">${x.passed === 'YES' ? t('ta_passed') : t('ta_notPassed')}</span>`}</td>
        <td>${x.writtenTotal === null ? '—' : `${x.writtenTotal}/${x.writtenMax}`}</td><td>${esc(t('tapp_dec_' + (x.decision || '')))}</td>
        <td>${x.cvUrl ? `<a href="${esc(x.cvUrl)}" target="_blank" rel="noopener">${t('tapp_cv')}</a>` : '—'}</td><td>${tappBtns(x)}</td></tr>`).join('')}</table>` : `<p class="hint">${t('tapp_none')}</p>`}`;
    $$('[data-cp]', el).forEach(b => b.onclick = () => { try { navigator.clipboard.writeText(b.dataset.cp); toast(t('tapp_copied')); } catch (e) { prompt('', b.dataset.cp); } });
    tappWire(el, r.apps, m => { toast(m); tappsTab(el); });
  }
  async function tappDetail(id) {
    const { view, busy } = C();
    view(t('loading'));
    let d;
    try { d = await api('adminTapp', { id: id }); } catch (e) { return view(`<div class="card"><div class="msg err">${esc(C().errText(e))}</div><a class="btn ghost" href="#/admin/tapps">${t('tapp_back')}</a></div>`); }
    const a = d.app, pass = a.passed === 'YES';
    const by = Object.keys(d.byModule || {}).map(m => { const v = d.byModule[m], p = v[1] ? v[0] / v[1] : 0; return `<div class="mbar ${p < .7 ? 'low' : ''}"><span>${esc(m)}. ${esc((d.moduleNames || {})[m] || '')}</span><div class="meter"><i style="width:${Math.round(p * 100)}%"></i></div><b>${v[0]}/${v[1]}</b></div>`; }).join('');
    const ansRows = (list, title) => `<details><summary><b>${title}</b> — ${list.filter(x => x.ok).length}/${list.length}</summary><table class="table">${list.map(x => `<tr><td>${x.k + 1}</td><td>${esc(x.q)}<div class="hint">${t('tapp_yourAns')}: <span style="color:var(--${x.ok ? 'ok' : 'bad'})">${esc(x.given || '—')}</span>${x.ok ? '' : ` · ${t('tapp_correctAns')}: ${esc(x.correct)}`}</div></td><td>${x.ok ? '✓' : '✗'}</td></tr>`).join('')}</table></details>`;
    view(`${C().msgBox()}<div class="crumbs"><a href="#/admin/tapps">${t('tapp_back')}</a></div><h1>${esc(a.name)}</h1>
      <p class="mono">${esc(a.email)} · ${esc(a.mobile)} · ${esc(a.id)} · ${(a.lang || 'en').toUpperCase()}${a.cvUrl ? ` · <a href="${esc(a.cvUrl)}" target="_blank" rel="noopener">${t('tapp_cv')}${a.cvName ? ' (' + esc(a.cvName) + ')' : ''}</a>` : ''}</p>
      <div class="kpis"><div class="kpi"><b>${a.mcq === null ? '—' : a.mcq + '/' + a.mcqTotal}</b><span>${t('ta_scoreA')} (≥ ${a.mcqPass})</span></div><div class="kpi"><b>${a.scen === null ? '—' : a.scen + '/' + a.scenTotal}</b><span>${t('ta_scoreB')} (≥ ${a.scenPass})</span></div>
      <div class="kpi"><b>${a.score === null ? '—' : a.score + '/' + a.total}</b><span>${a.score === null ? esc(t('tapp_status_' + a.status)) : pass ? t('ta_passed') : t('ta_notPassed')}</span></div><div class="kpi"><b>${a.writtenTotal === null ? '—' : a.writtenTotal + '/' + a.writtenMax}</b><span>${t('tapp_written')}</span></div></div>
      ${by ? `<h3>${t('tapp_byModule')}</h3><div class="card">${by}</div>` : ''}
      <h3>${t('ta_partC')}</h3><form id="tgf" class="card">${d.written.map(w => `<div class="field"><b>${esc(w.id)}. ${esc(w.q)}</b>${w.qLang !== w.q ? `<div class="hint">${esc(w.qLang)}</div>` : ''}
        <div class="ta-ans" dir="auto">${esc(w.answer || '—').replace(/\n/g, '<br>')}</div><label class="field" style="max-width:220px"><span>${esc(t('tapp_scoreOf', { m: w.max }))}</span><input name="s_${esc(w.id)}" type="number" min="0" max="${w.max}" step="1" value="${esc(w.score)}"></label></div>`).join('')}
        <label class="field"><span>${t('tapp_decision')}</span><select name="decision">${['', 'shortlisted', 'interview', 'hired', 'rejected'].map(v => `<option value="${v}" ${a.decision === v ? 'selected' : ''}>${esc(t('tapp_dec_' + v))}</option>`).join('')}</select></label>
        <label class="field"><span>${t('tapp_notes')}</span><textarea name="notes" rows="3">${esc(a.notes || '')}</textarea></label>
        ${a.reviewedBy ? `<p class="hint">${esc(a.reviewedBy)} · ${fd(a.reviewedAt)}</p>` : ''}<button class="btn gold">${t('tapp_saveReview')}</button></form>
      <h3>${t('tapp_answers')}</h3>${ansRows(d.mcq, t('ta_partA'))}${ansRows(d.scen, t('ta_partB'))}
      <div class="toolbar" style="margin-top:18px" id="tacts">${tappBtns(a).replace(/<a class="btn small ghost" href="#\/admin-tapp\/[^"]*">[^<]*<\/a>/, '')}<button class="btn small ghost" id="trs">${t('tapp_reset')}</button></div>`);
    tappWire($('#tacts'), [a], (m, gone) => { flash(m); gone ? C().go('/admin/tapps') : tappDetail(id); });
    $('#tgf').onsubmit = async ev => {
      ev.preventDefault(); const f = ev.target, b = f.querySelector('button.gold'), scores = {};
      d.written.forEach(w => { scores[w.id] = f['s_' + w.id].value; });
      busy(b, true);
      try { await api('adminTappGrade', { id: a.id, scores: scores, decision: f.decision.value, notes: f.notes.value }); flash(t('saved')); tappDetail(id); } catch (e) { toast(C().errText(e)); busy(b, false); }
    };
    const withReason = async (q, action, after) => { const reason = prompt(q); if (!reason) return; try { await api(action, { id: a.id, reason: reason }); after(); } catch (e) { toast(C().errText(e)); } };
    $('#trs').onclick = () => withReason(t('tapp_resetQ'), 'adminTappReset', () => { flash(t('saved')); tappDetail(id); });
  }

  window.IA_OPS = { trainerApply, tappsTab, tappDetail, staffSetup, feedbackForm, mgmtForm, board, auditTab, rolesTab, settingsExtra, feedbackExtra, request, groupPanel, trainerHome, courseBanner, certPdfButton, parseList, quotePdf };
})();
