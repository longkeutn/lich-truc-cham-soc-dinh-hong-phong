import { DEFAULT_MEMBER_NAME, APP_TITLE } from '@/lib/config';

export const APPS_SCRIPT_5_SHEETS_CODE = `/**
 * GOOGLE APPS SCRIPT WEB APP - ${APP_TITLE.toUpperCase()} v2.3
 * Tự động tạo và quản lý 10 Bảng Tính:
 *   5 Bảng gốc: Shifts, Members, Settings, Contacts, Reminders
 *   5 Bảng mới: VitalsLog, CareRoutines, DailyLogs, Expenses (Sổ Thu Chi), LabResults (Xét nghiệm & Hóa sinh)
 * Hỗ trợ API CRUD 2 chiều thời gian thực (Zero Hardcode) + ScriptCache 50ms.
 */

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || 'getAllData';
    const startDate = (e && e.parameter && e.parameter.startDate) || '';
    const endDate = (e && e.parameter && e.parameter.endDate) || '';
    const phase = (e && e.parameter && e.parameter.phase) || '';

    // 1. Tối ưu tốc độ phản hồi (50ms): Đọc từ ScriptCache nếu chưa có thay đổi mới
    if (action === 'getAllData' && !startDate && !endDate && !phase) {
      try {
        const cachedJson = CacheService.getScriptCache().get('CARE_ALL_DATA_V2');
        if (cachedJson) {
          return ContentService.createTextOutput(cachedJson).setMimeType(ContentService.MimeType.JSON);
        }
      } catch (cacheErr) {
        // Bỏ qua nếu vượt giới hạn kích thước CacheService (100KB)
      }
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (
      !ss.getSheetByName('Expenses') ||
      !ss.getSheetByName('LabResults') ||
      !ss.getSheetByName('DailyLogs') ||
      !ss.getSheetByName('CareRoutines') ||
      !ss.getSheetByName('VitalsLog') ||
      !ss.getSheetByName('Shifts') ||
      !ss.getSheetByName('Members') ||
      !ss.getSheetByName('Settings') ||
      !ss.getSheetByName('Contacts') ||
      !ss.getSheetByName('Reminders')
    ) {
      ensureSheetsSetup(ss);
    }

    if (action === 'getAllData') {
      const payload = {
        success: true,
        shifts: readShifts(ss, startDate, endDate, phase),
        members: readMembers(ss),
        patientInfo: readPatientInfo(ss),
        contacts: readContacts(ss),
        reminders: readReminders(ss),
        adminPin: readAdminPin(ss),
        expensePin: readExpensePin(ss),
        // === V2.0 & V2.2: Sổ Sức Khỏe Bố & Sổ Thu Chi ===
        vitalsLog: readVitalsLog(ss),
        careRoutines: readCareRoutines(ss),
        dailyLogs: readDailyLogs(ss),
        appointment: readAppointment(ss),
        bpThresholds: readBpThresholds(ss),
        expenses: readExpenses(ss),
        labResults: readLabResults(ss),
      };

      if (!startDate && !endDate && !phase) {
        try {
          const jsonStr = JSON.stringify(payload);
          if (jsonStr.length < 95000) {
            CacheService.getScriptCache().put('CARE_ALL_DATA_V2', jsonStr, 60);
          }
        } catch (cacheErr) {
          // ignore
        }
      }

      return jsonResponse(payload);
    }

    if (action === 'getShifts') {
      const startDate = (e && e.parameter && e.parameter.startDate) || '';
      const endDate = (e && e.parameter && e.parameter.endDate) || '';
      const phase = (e && e.parameter && e.parameter.phase) || '';
      return jsonResponse({ success: true, shifts: readShifts(ss, startDate, endDate, phase) });
    }

    if (action === 'getMembers') {
      return jsonResponse({ success: true, members: readMembers(ss) });
    }

    if (action === 'getContacts') {
      return jsonResponse({ success: true, contacts: readContacts(ss) });
    }

    if (action === 'getReminders') {
      return jsonResponse({ success: true, reminders: readReminders(ss) });
    }

    return jsonResponse({ success: true, message: 'Google Apps Script Service Active' });
  } catch (error) {
    return jsonResponse({ success: false, error: error.toString() });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  let journalRequest = false;
  // Khóa tối đa 10 giây để chống ghi đè đồng thời (Concurrency Lock)
  const hasLock = lock.tryLock(10000);
  if (!hasLock) {
    return jsonResponse({ success: false, error: 'Máy chủ Google Sheet đang bận xử lý yêu cầu khác, vui lòng thử lại sau giây lát.' });
  }

  try {
    const postData = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    journalRequest = postData.action === 'listHealthStatus' || postData.action === 'saveHealthStatus';
    if (journalRequest) return jsonResponse(handleHealthStatusJournal(ss, postData));
    ensureSheetsSetup(ss);

    const action = postData.action;

    // 1. Lưu Ca Trực (Shift)
    if (action === 'saveShift' && postData.shift) {
      saveShift(ss, postData.shift);
      return jsonResponse({ success: true, message: 'Đã lưu ca trực' });
    }

    // 2. Lưu / Xoá Thành Viên (Member)
    if (action === 'saveMember' && postData.member) {
      saveMember(ss, postData.member);
      return jsonResponse({ success: true, message: 'Đã lưu thành viên' });
    }
    if (action === 'deleteMember' && postData.memberId) {
      deleteRowById(ss, 'Members', postData.memberId);
      return jsonResponse({ success: true, message: 'Đã xoá thành viên' });
    }

    // 3. Lưu / Xoá Số Cấp Cứu (Contact)
    if (action === 'saveContact' && postData.contact) {
      saveContact(ss, postData.contact);
      return jsonResponse({ success: true, message: 'Đã lưu số khẩn cấp' });
    }
    if (action === 'deleteContact' && postData.contactId) {
      deleteRowById(ss, 'Contacts', postData.contactId);
      return jsonResponse({ success: true, message: 'Đã xoá số khẩn cấp' });
    }

    // 4. Lưu / Xoá Nhắc Nhở (Reminder)
    if (action === 'saveReminder' && postData.reminder) {
      saveReminder(ss, postData.reminder);
      return jsonResponse({ success: true, message: 'Đã lưu nhắc nhở' });
    }
    if (action === 'deleteReminder' && postData.reminderId) {
      deleteRowById(ss, 'Reminders', postData.reminderId);
      return jsonResponse({ success: true, message: 'Đã xoá nhắc nhở' });
    }

    // 5. Lưu Thông Tin Bệnh Nhân & Giai Đoạn (Patient Settings)
    if (action === 'saveSettings') {
      if (postData.patientInfo) savePatientInfo(ss, postData.patientInfo);
      if (postData.currentPhase) saveCurrentPhase(ss, postData.currentPhase);
      return jsonResponse({ success: true, message: 'Đã lưu thông tin cài đặt' });
    }

    // 6. Quản Lý Admin PIN
    if (action === 'verifyAdminPin') {
      const currentPin = readAdminPin(ss);
      const isValid = String(postData.pin || '').trim() === currentPin;
      return jsonResponse({ success: true, valid: isValid });
    }
    if (action === 'changeAdminPin') {
      const currentPin = readAdminPin(ss);
      if (String(postData.oldPin || '').trim() !== currentPin) {
        return jsonResponse({ success: false, message: 'Mã PIN cũ không chính xác' });
      }
      const newPin = String(postData.newPin || '').trim();
      if (newPin.length < 4) {
        return jsonResponse({ success: false, message: 'Mã PIN mới phải có ít nhất 4 ký tự' });
      }
      saveAdminPin(ss, newPin);
      return jsonResponse({ success: true, message: 'Đã đổi mã PIN Admin thành công' });
    }

    // ==========================================
    // V2.0 - SỔ SỨC KHỎE BỐ - ACTIONS MỚI
    // ==========================================

    // 7. Lưu / Xoá Huyết Áp & Sinh Hiệu (VitalsLog)
    if (action === 'saveVitals' && postData.vitals) {
      saveVitalsLog(ss, postData.vitals);
      return jsonResponse({ success: true, message: 'Đã lưu chỉ số sinh hiệu' });
    }
    if (action === 'deleteVitals' && postData.vitalsId) {
      deleteRowById(ss, 'VitalsLog', postData.vitalsId);
      return jsonResponse({ success: true, message: 'Đã xoá bản ghi sinh hiệu' });
    }

    // 8. Lưu / Xoá Đơn Thuốc & Bài Tập (CareRoutines)
    if (action === 'saveRoutine' && postData.routine) {
      saveRoutine(ss, postData.routine);
      return jsonResponse({ success: true, message: 'Đã lưu đầu việc chăm sóc' });
    }
    if (action === 'deleteRoutine' && postData.routineId) {
      deleteRowById(ss, 'CareRoutines', postData.routineId);
      return jsonResponse({ success: true, message: 'Đã xoá đầu việc' });
    }

    // 9. Tích / Bỏ Tích Hoàn Thành Hàng Ngày (DailyLogs)
    if (action === 'toggleDailyLog' && postData.dailyLog) {
      upsertDailyLog(ss, postData.dailyLog);
      return jsonResponse({ success: true, message: 'Đã cập nhật trạng thái' });
    }

    // 10. Lưu Lịch Tái Khám & Ngưỡng HA (Settings)
    if (action === 'saveAppointment' && postData.appointment) {
      saveAppointmentToSettings(ss, postData.appointment);
      return jsonResponse({ success: true, message: 'Đã lưu lịch tái khám' });
    }
    if (action === 'saveBpThresholds' && postData.bpThresholds) {
      saveBpThresholdsToSettings(ss, postData.bpThresholds);
      return jsonResponse({ success: true, message: 'Đã lưu ngưỡng huyết áp' });
    }

    // 11. V2.2: Quản lý Sổ Thu Chi Điều Trị (Expenses) & Mã PIN riêng (expense_pin)
    if (action === 'verifyExpensePin') {
      const currentExpPin = readExpensePin(ss);
      const isValidExp = String(postData.pin || '').trim() === currentExpPin;
      return jsonResponse({ success: true, valid: isValidExp });
    }
    if (action === 'changeExpensePin') {
      const currentExpPin = readExpensePin(ss);
      if (String(postData.oldPin || '').trim() !== currentExpPin) {
        return jsonResponse({ success: false, message: 'Mã PIN hiện tại của Sổ Thu Chi không chính xác' });
      }
      const newExpPin = String(postData.newPin || '').trim();
      if (newExpPin.length < 4) {
        return jsonResponse({ success: false, message: 'Mã PIN mới phải có ít nhất 4 ký tự' });
      }
      saveExpensePin(ss, newExpPin);
      return jsonResponse({ success: true, message: 'Đã đổi mã PIN Sổ Thu Chi thành công' });
    }
    if (action === 'saveExpense' && postData.expense) {
      saveExpense(ss, postData.expense);
      return jsonResponse({ success: true, message: 'Đã lưu khoản thu/chi' });
    }
    if (action === 'deleteExpense' && postData.expenseId) {
      deleteRowById(ss, 'Expenses', postData.expenseId);
      return jsonResponse({ success: true, message: 'Đã xoá khoản thu/chi' });
    }
    if (action === 'saveLabResult' && postData.labResult) {
      saveLabResult(ss, postData.labResult);
      return jsonResponse({ success: true, message: 'Đã lưu kết quả xét nghiệm' });
    }
    const targetLabId = postData.labId || postData.labResultId;
    if (action === 'deleteLabResult' && targetLabId) {
      deleteRowById(ss, 'LabResults', targetLabId);
      return jsonResponse({ success: true, message: 'Đã xoá kết quả xét nghiệm' });
    }

    return jsonResponse({ success: false, message: 'Thao tác không hợp lệ' });
  } catch (error) {
    return jsonResponse({ success: false, error: error.toString() });
  } finally {
    if (!journalRequest) {
      try { CacheService.getScriptCache().remove('CARE_ALL_DATA_V2'); } catch (cacheErr) {}
    }
    lock.releaseLock();
  }
}

// ==========================================
// TỰ ĐỘNG THIẾT LẬP 9 BẢNG TÍNH & DỮ LIỆU GỐC
// ==========================================
function ensureSheetsSetup(ss) {
  ss = ss || SpreadsheetApp.getActiveSpreadsheet();
  // Sheet 1: Shifts (Ca trực - 24 cột)
  let sheetShifts = ss.getSheetByName('Shifts');
  const shiftHeaders = [
    'shift_id', 'date', 'phase', 'shift_type', 'shift_name', 'time_range',
    'required_pax', 'assignee_1', 'assignee_2', 'is_understaffed',
    'handover_note', 'handover_by', 'handover_time',
    'vitals_bp', 'vitals_spo2', 'vitals_pulse', 'vitals_temp',
    'chk_feeding', 'chk_meds', 'chk_hygiene', 'chk_turning', 'updated_at',
    'supporters', 'all_assignees'
  ];
  if (!sheetShifts) {
    sheetShifts = ss.insertSheet('Shifts');
    sheetShifts.appendRow(shiftHeaders);
    sheetShifts.getRange(1, 1, 1, shiftHeaders.length).setFontWeight('bold').setBackground('#E2E8F0');
    sheetShifts.setFrozenRows(1);
  } else {
    if (sheetShifts.getMaxColumns() < shiftHeaders.length) {
      sheetShifts.insertColumnsAfter(sheetShifts.getMaxColumns(), shiftHeaders.length - sheetShifts.getMaxColumns());
    }
    if (!sheetShifts.getRange(1, 23).getValue()) sheetShifts.getRange(1, 23).setValue('supporters');
    if (!sheetShifts.getRange(1, 24).getValue()) sheetShifts.getRange(1, 24).setValue('all_assignees');
  }

  // Sheet 2: Members (Thành viên gia đình - 12 cột)
  let sheetMembers = ss.getSheetByName('Members');
  const memberHeaders = ['member_id', 'name', 'relation', 'phone', 'badge_color', 'avatar_initials', 'bg_light', 'border_light', 'text_color', 'accent_color', 'pill_badge', 'is_supporter'];
  if (!sheetMembers) {
    sheetMembers = ss.insertSheet('Members');
    sheetMembers.appendRow(memberHeaders);
    sheetMembers.getRange(1, 1, 1, memberHeaders.length).setFontWeight('bold').setBackground('#DBEAFE');
    sheetMembers.setFrozenRows(1);

    const defaultMembers = [
      ['mem-1', 'Bác Thành', 'Bác cả (Trưởng ban điều phối)', '0912 345 678', 'bg-blue-600', 'BT', 'bg-blue-50/90', 'border-blue-300', 'text-blue-900', 'bg-blue-600 text-white', 'bg-blue-100 text-blue-800 border-blue-300 font-bold', 'FALSE'],
      ['mem-2', 'Cô Lan', 'Cô ruột', '0983 222 111', 'bg-emerald-600', 'CL', 'bg-emerald-50/90', 'border-emerald-300', 'text-emerald-900', 'bg-emerald-600 text-white', 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold', 'FALSE'],
      ['mem-3', 'Anh Dũng', 'Con trai trưởng', '0977 888 999', 'bg-indigo-600', 'AD', 'bg-indigo-50/90', 'border-indigo-300', 'text-indigo-900', 'bg-indigo-600 text-white', 'bg-indigo-100 text-indigo-800 border-indigo-300 font-bold', 'FALSE'],
      ['mem-4', 'Chị Mai', 'Con dâu trưởng', '0904 555 444', 'bg-rose-600', 'CM', 'bg-rose-50/90', 'border-rose-300', 'text-rose-900', 'bg-rose-600 text-white', 'bg-rose-100 text-rose-800 border-rose-300 font-bold', 'FALSE'],
      ['mem-5', 'Anh Hùng', 'Con trai thứ', '0918 666 777', 'bg-amber-600', 'AH', 'bg-amber-50/90', 'border-amber-300', 'text-amber-950', 'bg-amber-600 text-white', 'bg-amber-100 text-amber-900 border-amber-300 font-bold', 'FALSE'],
      ['mem-6', 'Chị Trang', 'Con gái út', '0936 123 456', 'bg-purple-600', 'CT', 'bg-purple-50/90', 'border-purple-300', 'text-purple-900', 'bg-purple-600 text-white', 'bg-purple-100 text-purple-800 border-purple-300 font-bold', 'FALSE'],
      ['mem-7', 'Cháu Quân', 'Cháu đích tôn', '0988 999 112', 'bg-teal-600', 'CQ', 'bg-teal-50/90', 'border-teal-300', 'text-teal-900', 'bg-teal-600 text-white', 'bg-teal-100 text-teal-800 border-teal-300 font-bold', 'FALSE']
    ];
    defaultMembers.forEach(m => sheetMembers.appendRow(m));
  } else {
    if (sheetMembers.getMaxColumns() < memberHeaders.length) {
      sheetMembers.insertColumnsAfter(sheetMembers.getMaxColumns(), memberHeaders.length - sheetMembers.getMaxColumns());
    }
    if (!sheetMembers.getRange(1, 12).getValue()) sheetMembers.getRange(1, 12).setValue('is_supporter');
  }

  // Sheet 3: Settings (Thông tin hồ sơ sức khỏe & cấu hình V1 + V2.2)
  let sheetSettings = ss.getSheetByName('Settings');
  const requiredSettings = [
    ['patient_name', '${DEFAULT_MEMBER_NAME}', 'Họ và tên người thân chính'],
    ['patient_diagnosis', 'Theo dõi huyết áp, tim mạch & chăm sóc sức khỏe hằng ngày', 'Tình trạng sức khỏe / Theo dõi chính'],
    ['patient_hospital', 'Khám & kiểm tra định kỳ', 'Cơ sở y tế theo dõi'],
    ['patient_room', 'Tại nhà', 'Vị trí chăm sóc hiện tại'],
    ['patient_notes', 'Đo huyết áp hàng ngày (sáng/tối), uống thuốc đúng giờ, vận động và nghỉ ngơi hợp lý.', 'Lưu ý chăm sóc hàng ngày'],
    ['patient_birth_date', '', 'Ngày sinh người thân chính (YYYY-MM-DD)'],
    ['patient_gender', '', 'Giới tính người thân chính (male/female)'],
    ['emergency_phone', '115', 'Số điện thoại bác sĩ / liên hệ y tế'],
    ['current_phase', 'phase2', 'Chế độ chăm sóc tại nhà'],
    ['admin_pin', '1234', 'Mã PIN quyền Admin bảo mật'],
    ['expense_pin', '2468', 'Mã PIN riêng bảo mật Sổ Thu Chi'],
    ['app_mode', 'home_care', 'Chế độ ứng dụng (home_care)'],
    ['active_stage_id', 'stage-1', 'Giai đoạn chăm sóc đang kích hoạt'],
    ['default_recorder', 'Mẹ', 'Tên người ghi mặc định'],
    ['appt_next_date', '', 'Ngày tái khám tiếp theo (YYYY-MM-DD)'],
    ['appt_next_note', '', 'Ghi chú lịch tái khám tiếp theo'],
    ['appt_next_who', '', 'Người đưa đi tái khám'],
    ['appt_last_date', '', 'Ngày khám gần nhất (YYYY-MM-DD)'],
    ['appt_last_note', '', 'Lời dặn bác sĩ lần khám gần nhất'],
    ['bp_high_sys', '140', 'Ngưỡng cảnh báo HA tâm thu cao'],
    ['bp_high_dia', '90', 'Ngưỡng cảnh báo HA tâm trương cao'],
    ['bp_low_sys', '100', 'Ngưỡng cảnh báo HA tâm thu thấp'],
    ['bp_low_dia', '60', 'Ngưỡng cảnh báo HA tâm trương thấp']
  ];
  if (!sheetSettings) {
    sheetSettings = ss.insertSheet('Settings');
    const headers = ['key', 'value', 'description'];
    sheetSettings.appendRow(headers);
    sheetSettings.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#FEF3C7');
    sheetSettings.setFrozenRows(1);
    requiredSettings.forEach(s => sheetSettings.appendRow(s));
  } else {
    const data = sheetSettings.getDataRange().getValues();
    const existingKeys = {};
    for (let i = 1; i < data.length; i++) {
      existingKeys[String(data[i][0]).trim()] = true;
    }
    requiredSettings.forEach(s => {
      if (!existingKeys[s[0]]) {
        sheetSettings.appendRow(s);
      }
    });
  }

  // Sheet 4: Contacts (Danh bạ SOS khẩn cấp)
  let sheetContacts = ss.getSheetByName('Contacts');
  if (!sheetContacts) {
    sheetContacts = ss.insertSheet('Contacts');
    const headers = ['id', 'name', 'category', 'phone', 'note', 'address', 'is_primary'];
    sheetContacts.appendRow(headers);
    sheetContacts.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#FEE2E2');
    sheetContacts.setFrozenRows(1);

    const defaultContacts = [
      ['emg-1', 'Tổng đài Cấp cứu Y tế 115', 'ambulance', '115', 'Gọi cấp cứu y tế khẩn cấp 24/7', 'Toàn quốc', 'TRUE'],
      ['emg-2', 'Bác sĩ điều trị / Tư vấn gia đình', 'doctor', '0913 218 765', 'Bác sĩ theo dõi huyết áp & sức khỏe định kỳ', 'Bệnh viện / Phòng khám', 'TRUE'],
      ['emg-3', 'Chị Mai (Người thân phụ trách thuốc & quỹ)', 'family', '0904 555 444', 'Quản lý đơn thuốc và hồ sơ khám bệnh của gia đình', 'Gia đình', 'FALSE']
    ];
    defaultContacts.forEach(c => sheetContacts.appendRow(c));
  }

  // Sheet 5: Reminders (Nhắc nhở quan trọng trong ngày)
  let sheetReminders = ss.getSheetByName('Reminders');
  if (!sheetReminders) {
    sheetReminders = ss.insertSheet('Reminders');
    const headers = ['id', 'category', 'title', 'content', 'author', 'time', 'is_urgent', 'created_at'];
    sheetReminders.appendRow(headers);
    sheetReminders.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#FEF9C3');
    sheetReminders.setFrozenRows(1);

    const defaultReminders = [
      ['reminder-meds-1', 'meds', 'Đo huyết áp trước khi uống thuốc sáng', 'Ngồi nghỉ 5–10 phút trước khi đo huyết áp. Nếu huyết áp tâm thu < 100 hoặc tâm trương < 60, nghỉ ngơi và hỏi ý kiến Bác sĩ.', 'Gia đình', "'07:30", 'TRUE', new Date().toISOString()],
      ['reminder-feeding-2', 'feeding', 'Chế độ ăn nhạt & uống đủ nước ấm', 'Hạn chế ăn mặn, giảm muối và đồ nhiều dầu mỡ. Chia nhỏ lượng nước ấm uống đều trong ngày.', 'Gia đình', "'09:00", 'FALSE', new Date().toISOString()],
      ['reminder-condition-3', 'condition', 'Tập vận động nhẹ nhàng & theo dõi giấc ngủ', 'Đi bộ hoặc vận động nhẹ nhàng 15–20 phút mỗi buổi, tránh thay đổi tư thế đột ngột khi mới thức dậy.', 'Bác sĩ tư vấn', "'16:30", 'FALSE', new Date().toISOString()]
    ];
    defaultReminders.forEach(r => sheetReminders.appendRow(r));
  }

  // ==========================================
  // V2.0 - 3 SHEETS MỚI: VitalsLog, CareRoutines, DailyLogs
  // ==========================================

  // Sheet 6: VitalsLog (Nhật ký huyết áp & sinh hiệu - 14 cột)
  let sheetVitals = ss.getSheetByName('VitalsLog');
  const vitalsHeaders = [
    'id', 'date', 'time', 'period',
    'sys', 'dia', 'pulse', 'spo2', 'temp', 'blood_sugar',
    'note', 'alert_level', 'recorded_by', 'created_at'
  ];
  if (!sheetVitals) {
    sheetVitals = ss.insertSheet('VitalsLog');
    sheetVitals.appendRow(vitalsHeaders);
    sheetVitals.getRange(1, 1, 1, vitalsHeaders.length)
      .setFontWeight('bold').setBackground('#FDE2E2');
    sheetVitals.setFrozenRows(1);
    sheetVitals.getRange('E:G').setNumberFormat('0');
  }

  // Sheet 7: CareRoutines (Đơn thuốc & Bài tập phục hồi - 19 cột)
  let sheetRoutines = ss.getSheetByName('CareRoutines');
  const routineHeaders = [
    'id', 'stage_id', 'stage_name', 'category', 'med_type',
    'title', 'dosage', 'time_slots', 'instructions', 'condition_note',
    'is_active', 'sort_order', 'created_at', 'updated_at', 'description', 'image_url',
    'end_date', 'duration_days', 'visit_id'
  ];
  if (!sheetRoutines) {
    sheetRoutines = ss.insertSheet('CareRoutines');
    sheetRoutines.appendRow(routineHeaders);
    sheetRoutines.getRange(1, 1, 1, routineHeaders.length)
      .setFontWeight('bold').setBackground('#DBEAFE');
    sheetRoutines.setFrozenRows(1);

    // DỮ LIỆU MẪU - Đơn thuốc giai đoạn 1 (Mẹ thấy ngay khi mở app)
    const now = new Date().toISOString();
    const sampleRoutines = [
      ['routine-med-01', 'stage-1', 'Mới về nhà - Chăm sóc tích cực', 'meds', 'scheduled',
       'Amlodipine (Amlor) 5mg', '1 viên', '["morning","evening"]',
       'Uống sau ăn 30 phút. Đo HA trước khi uống.', 'Nếu HA tâm thu < 110: hoãn uống, gọi BS',
       'TRUE', 1, now, now, 'Thuốc hạ huyết áp - Viên nang cứng màu vàng-trắng (hoặc viên nén trắng)', ''],
      ['routine-med-02', 'stage-1', 'Mới về nhà - Chăm sóc tích cực', 'meds', 'scheduled',
       'Aspirin 81mg', '1 viên', '["morning"]',
       'Uống sau ăn sáng, không uống khi đói.', '',
       'TRUE', 2, now, now, 'Thuốc chống đông máu, ngừa tái phát đột quỵ - Viên nén nhỏ bao phim', ''],
      ['routine-med-03', 'stage-1', 'Mới về nhà - Chăm sóc tích cực', 'meds', 'scheduled',
       'Atorvastatin 20mg', '1 viên', '["evening"]',
       'Uống buổi tối trước khi ngủ.', '',
       'TRUE', 3, now, now, 'Thuốc hạ mỡ máu, ổn định thành mạch - Viên nén dài màu trắng', ''],
      ['routine-med-04', 'stage-1', 'Mới về nhà - Chăm sóc tích cực', 'meds', 'as_needed',
       'Paracetamol 500mg', '1 viên', '[]',
       'Khi đau đầu hoặc sốt ≥ 38°C. Cách ít nhất 6 giờ giữa 2 lần.', 'Tối đa 3 viên/ngày',
       'TRUE', 10, now, now, 'Thuốc giảm đau, hạ sốt - Viên nén dài màu trắng (hoặc sủi)', ''],
      ['routine-rehab-01', 'stage-1', 'Chăm sóc & Theo dõi tại nhà', 'rehab', '',
       'Đi bộ / tập vận động nhẹ nhàng', '15–20 phút', '["morning","afternoon"]',
       'Tập vừa sức, nghỉ ngơi ngay nếu thấy mỏi hoặc chóng mặt.', '',
       'TRUE', 5, now, now, '', ''],
      ['routine-care-01', 'stage-1', 'Chăm sóc & Theo dõi tại nhà', 'care', '',
       'Uống đủ nước ấm & ăn nhạt giảm muối', 'Hằng ngày', '["morning","noon","afternoon","evening"]',
       'Chia nhỏ lượng nước uống trong ngày, hạn chế đồ mặn và dầu mỡ.', '',
       'TRUE', 6, now, now, '', ''],
    ];
    sampleRoutines.forEach(r => sheetRoutines.appendRow(r));
  } else {
    if (sheetRoutines.getMaxColumns() < routineHeaders.length) {
      sheetRoutines.insertColumnsAfter(sheetRoutines.getMaxColumns(), routineHeaders.length - sheetRoutines.getMaxColumns());
    }
    if (!sheetRoutines.getRange(1, 15).getValue()) sheetRoutines.getRange(1, 15).setValue('description');
    if (!sheetRoutines.getRange(1, 16).getValue()) sheetRoutines.getRange(1, 16).setValue('image_url');
    if (!sheetRoutines.getRange(1, 17).getValue()) sheetRoutines.getRange(1, 17).setValue('end_date');
    if (!sheetRoutines.getRange(1, 18).getValue()) sheetRoutines.getRange(1, 18).setValue('duration_days');
    if (!sheetRoutines.getRange(1, 19).getValue()) sheetRoutines.getRange(1, 19).setValue('visit_id');
  }

  // Sheet 8: DailyLogs (Tích hoàn thành hàng ngày - 8 cột)
  let sheetDailyLogs = ss.getSheetByName('DailyLogs');
  const dailyLogHeaders = [
    'id', 'date', 'routine_id', 'time_slot',
    'is_done', 'done_at', 'done_by', 'note'
  ];
  if (!sheetDailyLogs) {
    sheetDailyLogs = ss.insertSheet('DailyLogs');
    sheetDailyLogs.appendRow(dailyLogHeaders);
    sheetDailyLogs.getRange(1, 1, 1, dailyLogHeaders.length)
      .setFontWeight('bold').setBackground('#D1FAE5');
    sheetDailyLogs.setFrozenRows(1);
  }

  // Sheet 9: Expenses (Sổ Theo Dõi Thu Chi Điều Trị - 13 cột)
  let sheetExpenses = ss.getSheetByName('Expenses');
  const expenseHeaders = [
    'id', 'date', 'type', 'amount', 'stage', 'category',
    'title', 'person_name', 'payment_source', 'note',
    'receipt_image', 'created_at', 'updated_at'
  ];
  if (!sheetExpenses) {
    sheetExpenses = ss.insertSheet('Expenses');
    sheetExpenses.appendRow(expenseHeaders);
    sheetExpenses.getRange(1, 1, 1, expenseHeaders.length)
      .setFontWeight('bold').setBackground('#CCFBF1');
    sheetExpenses.setFrozenRows(1);
    sheetExpenses.getRange('D:D').setNumberFormat('#,##0');
  }

  // Sheet 10: LabResults (Sổ Xét Nghiệm & Hóa Sinh - lưu JSON linh hoạt)
  let sheetLabs = ss.getSheetByName('LabResults');
  const labHeaders = ['id', 'date', 'facility', 'doctor', 'med_dose', 'note', 'json_payload', 'created_at'];
  if (!sheetLabs) {
    sheetLabs = ss.insertSheet('LabResults');
    sheetLabs.appendRow(labHeaders);
    sheetLabs.getRange(1, 1, 1, labHeaders.length)
      .setFontWeight('bold').setBackground('#E0E7FF');
    sheetLabs.setFrozenRows(1);
  }
}

// ==========================================
// CÁC HÀM ĐỌC DỮ LIỆU
// ==========================================
function formatRowDate(val) {
  if (!val) return '';
  if (val instanceof Date) {
    return Utilities.formatDate(val, 'GMT+7', 'yyyy-MM-dd');
  }
  const str = String(val).trim();
  if (/^\\d{4}-\\d{2}-\\d{2}/.test(str)) {
    return str.substring(0, 10);
  }
  if (/^\\d{1,2}\\/\\d{1,2}\\/\\d{4}$/.test(str)) {
    const parts = str.split('/');
    const dd = parts[0].length === 1 ? '0' + parts[0] : parts[0];
    const mm = parts[1].length === 1 ? '0' + parts[1] : parts[1];
    const yyyy = parts[2];
    return yyyy + '-' + mm + '-' + dd;
  }
  try {
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      return Utilities.formatDate(d, 'GMT+7', 'yyyy-MM-dd');
    }
  } catch (e) {}
  return str.substring(0, 10);
}

function readShifts(ss, startDate, endDate, phase) {
  const sheet = ss.getSheetByName('Shifts');
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  const shifts = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const shiftId = String(row[0] || '').trim();
    if (!shiftId) continue;

    let rowDate = formatRowDate(row[1]);
    if (!rowDate && /^\\d{4}-\\d{2}-\\d{2}_/.test(shiftId)) {
      rowDate = shiftId.substring(0, 10);
    }

    let rowPhase = String(row[2] || '').toLowerCase().replace(/[\\s_-]/g, '');
    if (rowPhase.includes('2')) rowPhase = 'phase2';
    else rowPhase = 'phase1';

    // Chỉ lọc nếu có tham số startDate/endDate/phase truyền vào
    if (phase && rowPhase !== phase) continue;
    if (startDate && rowDate && rowDate < startDate) continue;
    if (endDate && rowDate && rowDate > endDate) continue;

    const reqPax = parseInt(row[6] || '1', 10);
    let assignees = [];
    if (row[23]) {
      assignees = String(row[23]).split(',').map(function(s) { return s.trim(); }).filter(Boolean);
    } else {
      const a1 = row[7] ? String(row[7]).trim() : '';
      const a2 = row[8] ? String(row[8]).trim() : '';
      const list = [];
      if (a1) list.push(a1);
      if (a2) list.push(a2);
      assignees = list;
    }
    const rawSupporters = row[22] ? String(row[22]).trim() : '';
    const supporters = rawSupporters ? rawSupporters.split(',').map(function(s) { return s.trim(); }).filter(Boolean) : [];
    const assignedCount = assignees.filter(Boolean).length;
    const isUnderstaffed = assignedCount < reqPax;

    shifts.push({
      id: shiftId,
      date: rowDate,
      phase: rowPhase,
      type: String(row[3] || ''),
      name: String(row[4] || ''),
      timeRange: String(row[5] || ''),
      requiredPax: reqPax,
      assignees: assignees,
      supporters: supporters,
      isUnderstaffed: isUnderstaffed,
      handover: {
        note: String(row[10] || ''),
        author: String(row[11] || ''),
        updatedAt: String(row[12] || ''),
        vitals: {
          bp: String(row[13] || ''),
          spo2: String(row[14] || ''),
          pulse: String(row[15] || ''),
          temp: String(row[16] || '')
        }
      },
      checklist: {
        feeding: String(row[17]).toUpperCase() === 'TRUE',
        meds: String(row[18]).toUpperCase() === 'TRUE',
        hygiene: String(row[19]).toUpperCase() === 'TRUE',
        turning: String(row[20]).toUpperCase() === 'TRUE'
      },
      updatedAt: String(row[21] || '')
    });
  }
  return shifts;
}

function readMembers(ss) {
  const sheet = ss.getSheetByName('Members');
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  const members = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (row[0]) {
      members.push({
        id: String(row[0]),
        name: String(row[1] || ''),
        relation: String(row[2] || ''),
        phone: String(row[3] || ''),
        badgeColor: String(row[4] || 'bg-blue-600'),
        avatarInitials: String(row[5] || 'TV'),
        bgLight: String(row[6] || 'bg-blue-50/90'),
        borderLight: String(row[7] || 'border-blue-300'),
        textColor: String(row[8] || 'text-blue-900'),
        accentColor: String(row[9] || 'bg-blue-600 text-white'),
        pillBadge: String(row[10] || 'bg-blue-100 text-blue-800 border-blue-300 font-bold'),
        isSupporter: String(row[11] || '').toUpperCase() === 'TRUE'
      });
    }
  }
  return members;
}

function readPatientInfo(ss) {
  const sheet = ss.getSheetByName('Settings');
  const info = {
    name: '${DEFAULT_MEMBER_NAME}',
    diagnosis: 'Theo dõi huyết áp, tim mạch & chăm sóc sức khỏe hằng ngày',
    hospital: 'Khám & kiểm tra định kỳ',
    room: 'Tại nhà',
    notes: 'Đo huyết áp hàng ngày, uống thuốc đúng giờ, tập vận động và nghỉ ngơi đều đặn.',
    emergencyPhone: '115'
  };
  if (!sheet) return info;
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    const key = String(data[i][0]);
    const rawVal = data[i][1];
    const val = String(rawVal || '');
    if (key === 'patient_name' || key === 'member_name') info.name = val;
    if (key === 'patient_diagnosis' || key === 'member_diagnosis') info.diagnosis = val;
    if (key === 'patient_hospital' || key === 'member_hospital') info.hospital = val;
    if (key === 'patient_room' || key === 'member_room') info.room = val;
    if (key === 'patient_notes' || key === 'member_notes') info.notes = val;
    if (key === 'patient_birth_date') {
      info.birthDate = rawVal instanceof Date
        ? Utilities.formatDate(rawVal, Session.getScriptTimeZone() || 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd')
        : val.trim();
    }
    if (key === 'patient_gender') {
      const g = val.trim();
      if (g === 'male' || g === 'female') info.gender = g;
    }
    if (key === 'emergency_phone') info.emergencyPhone = val;
  }
  return info;
}

function readAdminPin(ss) {
  const sheet = ss.getSheetByName('Settings');
  if (!sheet) return '1234';
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === 'admin_pin') {
      return String(data[i][1] || '1234').trim();
    }
  }
  return '1234';
}

function readContacts(ss) {
  const sheet = ss.getSheetByName('Contacts');
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  const contacts = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (row[0]) {
      contacts.push({
        id: String(row[0]),
        name: String(row[1] || ''),
        category: String(row[2] || 'doctor'),
        phone: String(row[3] || ''),
        note: String(row[4] || ''),
        address: String(row[5] || ''),
        isPrimary: String(row[6]).toUpperCase() === 'TRUE'
      });
    }
  }
  return contacts;
}

function readReminders(ss) {
  const sheet = ss.getSheetByName('Reminders');
  if (!sheet) return [];
  const data = sheet.getDataRange().getValues();
  const reminders = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (row[0]) {
      reminders.push({
        id: String(row[0]),
        category: String(row[1] || 'general'),
        title: String(row[2] || ''),
        content: String(row[3] || ''),
        author: String(row[4] || ''),
        time: formatRowTime(row[5]),
        isUrgent: String(row[6]).toUpperCase() === 'TRUE'
      });
    }
  }
  return reminders;
}

// ==========================================
// CÁC HÀM GHI DỮ LIỆU
// ==========================================
function saveShift(ss, shift) {
  const sheet = ss.getSheetByName('Shifts');
  if (!sheet) return;

  // Đảm bảo trang tính có tối thiểu 24 cột trước khi ghi dữ liệu
  if (sheet.getMaxColumns() < 24) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), 24 - sheet.getMaxColumns());
  }

  const data = sheet.getDataRange().getValues();
  let dateStr = String(shift.date || '').trim();
  if (/^\\d{1,2}\\/\\d{1,2}\\/\\d{4}$/.test(dateStr)) {
    const parts = dateStr.split('/');
    dateStr = parts[2] + '-' + (parts[1].length === 1 ? '0' + parts[1] : parts[1]) + '-' + (parts[0].length === 1 ? '0' + parts[0] : parts[0]);
  } else if (/^\\d{4}-\\d{2}-\\d{2}/.test(dateStr)) {
    dateStr = dateStr.substring(0, 10);
  }
  if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(dateStr) && /^\\d{4}-\\d{2}-\\d{2}_/.test(shift.id || '')) {
    dateStr = String(shift.id).substring(0, 10);
  }

  const allAssignees = (shift.assignees || []).filter(Boolean).map(function(s) { return String(s).trim(); }).join(', ');
  const supporters = (shift.supporters || []).filter(Boolean).map(function(s) { return String(s).trim(); }).join(', ');
  const rowValues = [
    String(shift.id || '').trim(),
    dateStr,
    String(shift.phase || '').trim(),
    String(shift.type || ''),
    String(shift.name || ''),
    String(shift.timeRange || ''),
    parseInt(shift.requiredPax || 1, 10),
    (shift.assignees && shift.assignees[0]) ? String(shift.assignees[0]).trim() : '',
    (shift.assignees && shift.assignees[1]) ? String(shift.assignees[1]).trim() : '',
    shift.isUnderstaffed ? 'TRUE' : 'FALSE',
    (shift.handover && shift.handover.note) || '',
    (shift.handover && shift.handover.author) || '',
    (shift.handover && shift.handover.updatedAt) || '',
    (shift.handover && shift.handover.vitals && shift.handover.vitals.bp) || '',
    (shift.handover && shift.handover.vitals && shift.handover.vitals.spo2) || '',
    (shift.handover && shift.handover.vitals && shift.handover.vitals.pulse) || '',
    (shift.handover && shift.handover.vitals && shift.handover.vitals.temp) || '',
    (shift.checklist && shift.checklist.feeding) ? 'TRUE' : 'FALSE',
    (shift.checklist && shift.checklist.meds) ? 'TRUE' : 'FALSE',
    (shift.checklist && shift.checklist.hygiene) ? 'TRUE' : 'FALSE',
    (shift.checklist && shift.checklist.turning) ? 'TRUE' : 'FALSE',
    new Date().toISOString(),
    supporters,
    allAssignees
  ];

  const targetId = String(shift.id || '').trim();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0] || '').trim() === targetId) {
      sheet.getRange(i + 1, 1, 1, rowValues.length).setValues([rowValues]);
      return;
    }
  }
  sheet.appendRow(rowValues);
}

function saveMember(ss, member) {
  const sheet = ss.getSheetByName('Members');
  if (!sheet) return;
  const data = sheet.getDataRange().getValues();
  const rowValues = [
    member.id, member.name, member.relation, member.phone,
    member.badgeColor || 'bg-blue-600', member.avatarInitials || 'TV',
    member.bgLight || 'bg-blue-50/90', member.borderLight || 'border-blue-300',
    member.textColor || 'text-blue-900', member.accentColor || 'bg-blue-600 text-white',
    member.pillBadge || 'bg-blue-100 text-blue-800 border-blue-300 font-bold',
    member.isSupporter ? 'TRUE' : 'FALSE'
  ];
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === member.id) {
      sheet.getRange(i + 1, 1, 1, rowValues.length).setValues([rowValues]);
      return;
    }
  }
  sheet.appendRow(rowValues);
}

function saveContact(ss, contact) {
  const sheet = ss.getSheetByName('Contacts');
  const data = sheet.getDataRange().getValues();
  const rowValues = [
    contact.id, contact.name, contact.category, contact.phone,
    contact.note || '', contact.address || '', contact.isPrimary ? 'TRUE' : 'FALSE'
  ];
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === contact.id) {
      sheet.getRange(i + 1, 1, 1, rowValues.length).setValues([rowValues]);
      return;
    }
  }
  sheet.appendRow(rowValues);
}

function saveReminder(ss, reminder) {
  const sheet = ss.getSheetByName('Reminders');
  if (!sheet || !reminder) return;
  const data = sheet.getDataRange().getValues();
  const rowValues = [
    reminder.id, reminder.category, reminder.title, reminder.content,
    reminder.author, "'" + formatRowTime(reminder.time), reminder.isUrgent ? 'TRUE' : 'FALSE', new Date().toISOString()
  ];
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === reminder.id) {
      sheet.getRange(i + 1, 1, 1, rowValues.length).setValues([rowValues]);
      return;
    }
  }
  sheet.appendRow(rowValues);
}

function savePatientInfo(ss, info) {
  const sheet = ss.getSheetByName('Settings');
  if (!sheet) return;
  const data = sheet.getDataRange().getValues();
  const map = {
    patient_name: info.name,
    patient_diagnosis: info.diagnosis,
    patient_hospital: info.hospital,
    patient_room: info.room,
    patient_notes: info.notes,
    patient_birth_date: info.birthDate !== undefined ? "'" + String(info.birthDate || '').trim() : undefined,
    patient_gender: info.gender !== undefined ? String(info.gender || '').trim() : undefined,
    emergency_phone: info.emergencyPhone || ''
  };
  const updatedKeys = {};
  for (let i = 1; i < data.length; i++) {
    const key = String(data[i][0]);
    if (map[key] !== undefined) {
      sheet.getRange(i + 1, 2).setValue(map[key]);
      updatedKeys[key] = true;
    }
  }
  const descMap = {
    patient_birth_date: 'Ngày sinh người thân chính (YYYY-MM-DD)',
    patient_gender: 'Giới tính người thân chính (male/female)',
    emergency_phone: 'Số điện thoại bác sĩ / liên hệ y tế'
  };
  Object.keys(map).forEach(function(k) {
    if (map[k] !== undefined && !updatedKeys[k]) {
      sheet.appendRow([k, map[k], descMap[k] || '']);
    }
  });
}

function saveCurrentPhase(ss, phase) {
  const sheet = ss.getSheetByName('Settings');
  if (!sheet) return;
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === 'current_phase') {
      sheet.getRange(i + 1, 2).setValue(phase);
      return;
    }
  }
  sheet.appendRow(['current_phase', phase, 'Giai đoạn hiện tại']);
}

function saveAdminPin(ss, pin) {
  const sheet = ss.getSheetByName('Settings');
  if (!sheet) return;
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === 'admin_pin') {
      sheet.getRange(i + 1, 2).setValue(String(pin).trim());
      return;
    }
  }
  sheet.appendRow(['admin_pin', String(pin).trim(), 'Mã PIN quyền Admin bảo mật']);
}

// ==========================================
// V2.0 - ĐỌC DỮ LIỆU MỚI (VitalsLog, CareRoutines, DailyLogs)
// ==========================================

function formatRowTime(val) {
  if (!val) return '';
  if (val instanceof Date) {
    var h = val.getHours();
    var m = val.getMinutes();
    return (h < 10 ? '0' + h : '' + h) + ':' + (m < 10 ? '0' + m : '' + m);
  }
  var str = String(val).trim();
  if (!str) return '';
  var match = str.match(/(?:(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[a-z]*\\s+[^:]*?|\\b1899-\\d{2}-\\d{2}[T\\s]|(?:^|\\s|T))(\\d{1,2})[:hH](\\d{2})/i);
  if (match) {
    var hh = parseInt(match[1], 10);
    var mm = match[2];
    return (hh < 10 ? '0' + hh : '' + hh) + ':' + mm;
  }
  return str;
}

function readVitalsLog(ss) {
  const sheet = ss.getSheetByName('VitalsLog');
  if (!sheet || sheet.getLastRow() <= 1) return [];
  const data = sheet.getDataRange().getValues();
  const results = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row[0]) continue;
    results.push({
      id: String(row[0]),
      date: formatRowDate(row[1]),
      time: formatRowTime(row[2]),
      period: String(row[3] || 'morning'),
      sys: Number(row[4]) || 0,
      dia: Number(row[5]) || 0,
      pulse: row[6] !== '' && row[6] !== null ? Number(row[6]) : undefined,
      spo2: row[7] !== '' && row[7] !== null ? Number(row[7]) : undefined,
      temp: row[8] !== '' && row[8] !== null ? Number(row[8]) : undefined,
      bloodSugar: row[9] !== '' && row[9] !== null ? Number(row[9]) : undefined,
      note: String(row[10] || ''),
      alertLevel: String(row[11] || 'normal'),
      recordedBy: String(row[12] || 'Mẹ'),
      createdAt: String(row[13] || '')
    });
  }
  return results;
}

function readCareRoutines(ss) {
  const sheet = ss.getSheetByName('CareRoutines');
  if (!sheet || sheet.getLastRow() <= 1) return [];
  const data = sheet.getDataRange().getValues();
  const results = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row[0]) continue;
    let timeSlots = [];
    try {
      const parsed = JSON.parse(String(row[7] || '[]'));
      if (Array.isArray(parsed)) {
        timeSlots = parsed.filter(function(s) {
          return s === 'morning' || s === 'noon' || s === 'afternoon' || s === 'evening';
        });
      }
    } catch(e) { timeSlots = []; }
    results.push({
      id: String(row[0]),
      stageId: String(row[1]),
      stageName: String(row[2]),
      category: String(row[3]),
      medType: String(row[4] || '') || undefined,
      title: String(row[5]),
      dosage: String(row[6] || ''),
      timeSlots: timeSlots,
      instructions: String(row[8] || ''),
      conditionNote: String(row[9] || ''),
      isActive: String(row[10]).toUpperCase() === 'TRUE',
      sortOrder: Number(row[11]) || 0,
      createdAt: String(row[12] || ''),
      updatedAt: String(row[13] || ''),
      description: String(row[14] || ''),
      imageUrl: String(row[15] || ''),
      endDate: row[16] ? formatRowDate(row[16]) : undefined,
      durationDays: Number(row[17]) > 0 ? Number(row[17]) : undefined,
      visitId: String(row[18] || '') || undefined
    });
  }
  return results;
}

function readDailyLogs(ss) {
  const sheet = ss.getSheetByName('DailyLogs');
  if (!sheet || sheet.getLastRow() <= 1) return [];
  const data = sheet.getDataRange().getValues();
  const results = [];
  // Chỉ trả về 30 ngày gần nhất
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 30);
  const cutoffStr = Utilities.formatDate(cutoff, 'GMT+7', 'yyyy-MM-dd');
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row[0]) continue;
    const dateStr = formatRowDate(row[1]);
    if (dateStr < cutoffStr) continue;
    results.push({
      id: String(row[0]),
      date: dateStr,
      routineId: String(row[2]),
      timeSlot: String(row[3]),
      isDone: String(row[4]).toUpperCase() === 'TRUE',
      doneAt: formatRowTime(row[5]),
      doneBy: String(row[6] || ''),
      note: String(row[7] || '')
    });
  }
  return results;
}

function readAppointment(ss) {
  const sheet = ss.getSheetByName('Settings');
  if (!sheet) return {};
  const data = sheet.getDataRange().getValues();
  const result = {};
  const map = {
    appt_next_date: 'nextDate',
    appt_next_note: 'nextNote',
    appt_next_who: 'nextWho',
    appt_last_date: 'lastDate',
    appt_last_note: 'lastNote',
    next_appointment_date: 'nextDate',
    next_appointment_note: 'nextNote',
    next_appointment_who: 'nextWho',
    last_visit_date: 'lastDate',
    last_visit_note: 'lastNote'
  };
  for (let i = 1; i < data.length; i++) {
    const key = String(data[i][0]).trim();
    if (map[key]) {
      const prop = map[key];
      result[prop] = (prop === 'nextDate' || prop === 'lastDate') ? formatRowDate(data[i][1]) : String(data[i][1] || '');
    }
  }
  return result;
}

function readBpThresholds(ss) {
  const sheet = ss.getSheetByName('Settings');
  if (!sheet) return { highSys: 140, highDia: 90, lowSys: 100, lowDia: 60 };
  const data = sheet.getDataRange().getValues();
  const result = { highSys: 140, highDia: 90, lowSys: 100, lowDia: 60 };
  for (let i = 1; i < data.length; i++) {
    const key = String(data[i][0]);
    if (key === 'bp_high_sys') result.highSys = Number(data[i][1]) || 140;
    if (key === 'bp_high_dia') result.highDia = Number(data[i][1]) || 90;
    if (key === 'bp_low_sys') result.lowSys = Number(data[i][1]) || 100;
    if (key === 'bp_low_dia') result.lowDia = Number(data[i][1]) || 60;
  }
  return result;
}

// ==========================================
// V2.0 - GHI DỮ LIỆU MỚI
// ==========================================

function saveVitalsLog(ss, v) {
  const sheet = ss.getSheetByName('VitalsLog');
  if (!sheet) return;
  // Tìm row cũ theo id để update, hoặc append mới
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === v.id) {
      const row = [v.id, v.date, v.time, v.period, v.sys, v.dia,
        v.pulse || '', v.spo2 || '', v.temp || '', v.bloodSugar || '',
        v.note || '', v.alertLevel || 'normal', v.recordedBy || 'Mẹ', v.createdAt || new Date().toISOString()];
      sheet.getRange(i + 1, 1, 1, row.length).setValues([row]);
      return;
    }
  }
  sheet.appendRow([v.id, v.date, v.time, v.period, v.sys, v.dia,
    v.pulse || '', v.spo2 || '', v.temp || '', v.bloodSugar || '',
    v.note || '', v.alertLevel || 'normal', v.recordedBy || 'Mẹ', v.createdAt || new Date().toISOString()]);
}

function saveRoutine(ss, r) {
  const sheet = ss.getSheetByName('CareRoutines');
  if (!sheet) return;
  if (sheet.getMaxColumns() < 19) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), 19 - sheet.getMaxColumns());
  }
  const timeSlotsStr = JSON.stringify(r.timeSlots || []);
  const now = new Date().toISOString();
  const row = [r.id, r.stageId, r.stageName, r.category, r.medType || '',
    r.title, r.dosage || '', timeSlotsStr, r.instructions || '', r.conditionNote || '',
    r.isActive ? 'TRUE' : 'FALSE', r.sortOrder || 0, r.createdAt || now, now,
    r.description || '', r.imageUrl || '',
    r.endDate ? "'" + formatRowDate(r.endDate) : '',
    r.durationDays && Number(r.durationDays) > 0 ? Number(r.durationDays) : '',
    r.visitId || ''];

  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === r.id) {
      sheet.getRange(i + 1, 1, 1, row.length).setValues([row]);
      return;
    }
  }
  sheet.appendRow(row);
}

function upsertDailyLog(ss, log) {
  const sheet = ss.getSheetByName('DailyLogs');
  if (!sheet) return;
  const row = [log.id, log.date, log.routineId, log.timeSlot,
    log.isDone ? 'TRUE' : 'FALSE', log.doneAt || '', log.doneBy || '', log.note || ''];

  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === log.id) {
      sheet.getRange(i + 1, 1, 1, row.length).setValues([row]);
      return;
    }
  }
  sheet.appendRow(row);
}

function saveAppointmentToSettings(ss, appt) {
  const sheet = ss.getSheetByName('Settings');
  if (!sheet) return;
  const map = {};
  if (appt.nextDate !== undefined) map.appt_next_date = appt.nextDate || '';
  if (appt.nextNote !== undefined) map.appt_next_note = appt.nextNote || '';
  if (appt.nextWho !== undefined) map.appt_next_who = appt.nextWho || '';
  if (appt.lastDate !== undefined) map.appt_last_date = appt.lastDate || '';
  if (appt.lastNote !== undefined) map.appt_last_note = appt.lastNote || '';

  const data = sheet.getDataRange().getValues();
  for (const [key, val] of Object.entries(map)) {
    let found = false;
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]) === key) {
        sheet.getRange(i + 1, 2).setValue(val);
        found = true;
        break;
      }
    }
    if (!found) sheet.appendRow([key, val, 'Lịch tái khám']);
  }

  // Đồng thời cập nhật vào emergency_phone metadata cho profile 'father' nếu có
  try {
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]) === 'emergency_phone') {
        const rawPhone = String(data[i][1] || '');
        if (rawPhone.includes(' ||META||')) {
          const parts = rawPhone.split(' ||META||');
          const meta = JSON.parse(parts[1]);
          if (Array.isArray(meta.healthProfiles)) {
            const fProf = meta.healthProfiles.find(function(p) { return p && p.id === 'father'; });
            if (fProf) {
              fProf.appointment = fProf.appointment || {};
              if (appt.nextDate !== undefined) fProf.appointment.nextDate = appt.nextDate || '';
              if (appt.nextNote !== undefined) fProf.appointment.nextNote = appt.nextNote || '';
              if (appt.nextWho !== undefined) fProf.appointment.nextWho = appt.nextWho || '';
              if (appt.lastDate !== undefined) fProf.appointment.lastDate = appt.lastDate || '';
              if (appt.lastNote !== undefined) fProf.appointment.lastNote = appt.lastNote || '';
              sheet.getRange(i + 1, 2).setValue(parts[0] + ' ||META||' + JSON.stringify(meta));
            }
          }
        }
        break;
      }
    }
  } catch (metaErr) {}
}

function saveBpThresholdsToSettings(ss, bp) {
  const sheet = ss.getSheetByName('Settings');
  if (!sheet) return;
  const map = {
    bp_high_sys: bp.highSys || 140,
    bp_high_dia: bp.highDia || 90,
    bp_low_sys: bp.lowSys || 100,
    bp_low_dia: bp.lowDia || 60
  };
  const data = sheet.getDataRange().getValues();
  for (const [key, val] of Object.entries(map)) {
    let found = false;
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]) === key) {
        sheet.getRange(i + 1, 2).setValue(val);
        found = true;
        break;
      }
    }
    if (!found) sheet.appendRow([key, val, 'Ngưỡng huyết áp']);
  }
}

function readExpensePin(ss) {
  const sheet = ss.getSheetByName('Settings');
  if (!sheet || sheet.getLastRow() <= 1) return '2468';
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === 'expense_pin') {
      return String(data[i][1] || '2468');
    }
  }
  return '2468';
}

function saveExpensePin(ss, pin) {
  const sheet = ss.getSheetByName('Settings');
  if (!sheet) return;
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === 'expense_pin') {
      sheet.getRange(i + 1, 2).setValue(String(pin));
      return;
    }
  }
  sheet.appendRow(['expense_pin', String(pin), 'Mã PIN riêng bảo mật Sổ Thu Chi Điều Trị']);
}

function readExpenses(ss) {
  const sheet = ss.getSheetByName('Expenses');
  if (!sheet || sheet.getLastRow() <= 1) return [];
  const data = sheet.getDataRange().getValues();
  return data.slice(1).filter(row => row[0]).map(row => ({
    id: String(row[0]),
    date: formatRowDate(row[1]),
    type: String(row[2] || 'out'),
    amount: Number(row[3]) || 0,
    stage: String(row[4] || 'home_care'),
    category: String(row[5] || 'other_expense'),
    title: String(row[6] || ''),
    personName: String(row[7] || ''),
    paymentSource: String(row[8] || 'fund_or_advance'),
    note: row[9] ? String(row[9]) : '',
    receiptImage: row[10] ? String(row[10]) : '',
    createdAt: String(row[11] || ''),
    updatedAt: String(row[12] || '')
  })).sort((a, b) => b.date.localeCompare(a.date) || (b.createdAt || '').localeCompare(a.createdAt || ''));
}

function saveExpense(ss, e) {
  const sheet = ss.getSheetByName('Expenses');
  if (!sheet || !e) return;
  const rowData = [
    e.id,
    "'" + (e.date || ''),
    e.type || 'out',
    Number(e.amount) || 0,
    e.stage || 'home_care',
    e.category || 'other_expense',
    e.title || '',
    e.personName || '',
    e.paymentSource || 'fund_or_advance',
    e.note || '',
    e.receiptImage || '',
    e.createdAt || new Date().toISOString(),
    e.updatedAt || new Date().toISOString()
  ];
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(e.id)) {
      sheet.getRange(i + 1, 1, 1, 13).setValues([rowData]);
      return;
    }
  }
  sheet.appendRow(rowData);
}

function readLabResults(ss) {
  const sheet = ss.getSheetByName('LabResults');
  if (!sheet || sheet.getLastRow() <= 1) return [];
  const data = sheet.getDataRange().getValues();
  const list = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (!row[0]) continue;
    try {
      const parsed = JSON.parse(String(row[6] || '{}'));
      if (parsed && parsed.id) {
        parsed.date = formatRowDate(row[1] || parsed.date);
        list.push(parsed);
      }
    } catch (err) {}
  }
  return list.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

function saveLabResult(ss, lab) {
  const sheet = ss.getSheetByName('LabResults');
  if (!sheet || !lab) return;
  const rowData = [
    String(lab.id),
    "'" + (lab.date || ''),
    lab.facility || '',
    lab.doctor || '',
    lab.medDose || '',
    lab.note || '',
    JSON.stringify(lab),
    lab.createdAt || new Date().toISOString()
  ];
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(lab.id)) {
      sheet.getRange(i + 1, 1, 1, rowData.length).setValues([rowData]);
      return;
    }
  }
  sheet.appendRow(rowData);
}

function deleteRowById(ss, sheetName, id) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(id)) {
      sheet.deleteRow(i + 1);
      return;
    }
  }
}


// Independent journal. An entry without blood pressure never reaches VitalsLog.
function handleHealthStatusJournal(ss, request) {
  const saving = request.action === 'saveHealthStatus';
  const input = request.entry;
  const profileId = saving ? input && input.profileId : request.profileId;
  if (typeof profileId !== 'string' || !/^[a-zA-Z0-9_-]{1,100}$/.test(profileId)) {
    return { success: false, message: 'Hồ sơ không hợp lệ' };
  }

  let sheet = ss.getSheetByName('HealthStatusJournal');
  if (!saving) {
    const entries = [];
    if (sheet && sheet.getLastRow() > 1) {
      const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 3).getValues();
      for (const row of rows) {
        if (row[1] !== profileId) continue;
        try {
          const entry = JSON.parse(row[2]);
          if (entry && entry.profileId === profileId && entry.id === row[0]) entries.push(entry);
        } catch (_) {
          // A damaged historical row should not prevent reading other entries.
        }
      }
    }
    return { success: true, entries: entries };
  }

  if (!isValidHealthStatusJournalEntry(input)) {
    return { success: false, message: 'Bản ghi trạng thái không hợp lệ' };
  }
  if (!sheet) {
    sheet = ss.insertSheet('HealthStatusJournal');
    sheet.getRange(1, 1, 1, 3).setValues([['entry_id', 'profile_id', 'entry_json']]);
    sheet.setFrozenRows(1);
  }

  // The caller holds the script lock. A retry with the same id updates the same row.
  let rowNumber = sheet.getLastRow() + 1;
  if (rowNumber > 2) {
    const match = sheet.getRange(2, 1, rowNumber - 2, 1).createTextFinder(input.id).matchEntireCell(true).findNext();
    if (match) {
      rowNumber = match.getRow();
      if (sheet.getRange(rowNumber, 2).getValue() !== profileId) {
        return { success: false, message: 'Bản ghi thuộc hồ sơ khác' };
      }
    }
  }

  const fields = [
    'id', 'profileId', 'date', 'time', 'tags', 'note', 'pulse', 'pulseSource',
    'temperature', 'durationMinutes', 'followUpPulse', 'followUpAfterMinutes',
    'glucose', 'glucoseUnit', 'glucoseContext', 'glucoseSource',
    'lastMealTime', 'coffeeTime', 'recordedBy',
  ];
  const entry = {};
  for (const field of fields) {
    if (input[field] !== undefined) entry[field] = input[field];
  }
  if (Array.isArray(input.followUps) && input.followUps.length > 0) {
    const fuFields = ['id', 'time', 'glucose', 'glucoseUnit', 'pulse', 'afterFoodOrDrink', 'symptomsRelieved', 'note'];
    entry.followUps = input.followUps.map(fu => {
      const cleanFu = {};
      for (const f of fuFields) {
        if (fu[f] !== undefined) cleanFu[f] = fu[f];
      }
      return cleanFu;
    });
  }
  sheet.getRange(rowNumber, 1, 1, 3).setValues([[input.id, profileId, JSON.stringify(entry)]]);
  SpreadsheetApp.flush();
  return { success: true, entryId: input.id };
}

function isValidHealthStatusJournalEntry(entry) {
  const timePattern = /^([01]\\d|2[0-3]):[0-5]\\d$/;
  function optionalNumber(value, min, max, integer) {
    return value === undefined || (typeof value === 'number' && Number.isFinite(value) &&
      value >= min && value <= max && (!integer || Number.isInteger(value)));
  }
  function isValidGlucosePair(value, unit) {
    if (value === undefined) return unit === undefined;
    if (unit !== 'mmol/L' && unit !== 'mg/dL') return false;
    if (typeof value !== 'number' || !Number.isFinite(value)) return false;
    return unit === 'mg/dL' ? (value >= 18 && value <= 900) : (value >= 1 && value <= 50);
  }
  function isValidFollowUp(fu) {
    if (!fu || typeof fu !== 'object' ||
      typeof fu.id !== 'string' || !/^fu-[a-zA-Z0-9-]{1,60}$/.test(fu.id) ||
      typeof fu.time !== 'string' || !timePattern.test(fu.time) ||
      !isValidGlucosePair(fu.glucose, fu.glucoseUnit) ||
      !optionalNumber(fu.pulse, 1, 350, true) ||
      (fu.afterFoodOrDrink !== undefined && typeof fu.afterFoodOrDrink !== 'boolean') ||
      (fu.symptomsRelieved !== undefined && typeof fu.symptomsRelieved !== 'boolean') ||
      (fu.note !== undefined && (typeof fu.note !== 'string' || fu.note.length > 300))) {
      return false;
    }
    return Boolean(fu.glucose !== undefined || fu.pulse !== undefined ||
      fu.afterFoodOrDrink || fu.symptomsRelieved || (fu.note && fu.note.trim()));
  }
  if (!entry || typeof entry.id !== 'string' || !/^hs-[a-zA-Z0-9-]{1,80}$/.test(entry.id) ||
    typeof entry.date !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(entry.date) ||
    typeof entry.time !== 'string' || !timePattern.test(entry.time) ||
    !Array.isArray(entry.tags) || entry.tags.length > 30 ||
    !entry.tags.every(tag => typeof tag === 'string' && tag.length > 0 && tag.length <= 150) ||
    typeof entry.note !== 'string' || entry.note.length > 1000 ||
    typeof entry.recordedBy !== 'string' || entry.recordedBy.length > 100 ||
    !optionalNumber(entry.pulse, 1, 350, true) ||
    !optionalNumber(entry.temperature, 20, 50, false) ||
    !optionalNumber(entry.durationMinutes, 1, 10080, true) ||
    !optionalNumber(entry.followUpPulse, 1, 350, true) ||
    !optionalNumber(entry.followUpAfterMinutes, 1, 1440, true) ||
    (entry.followUpAfterMinutes !== undefined && entry.followUpPulse === undefined) ||
    (entry.pulseSource !== undefined && (
      entry.pulse === undefined || !['amazfit', 'omron', 'manual', 'other'].includes(entry.pulseSource)
    )) ||
    !isValidGlucosePair(entry.glucose, entry.glucoseUnit) ||
    (entry.glucoseContext !== undefined && (
      entry.glucose === undefined || !['symptomatic', 'fasting', 'before_meal', 'after_meal', 'recheck'].includes(entry.glucoseContext)
    )) ||
    (entry.glucoseSource !== undefined && (
      entry.glucose === undefined || !['yuwell_582', 'other_meter'].includes(entry.glucoseSource)
    )) ||
    (entry.lastMealTime !== undefined && (typeof entry.lastMealTime !== 'string' || !timePattern.test(entry.lastMealTime))) ||
    (entry.coffeeTime !== undefined && (typeof entry.coffeeTime !== 'string' || !timePattern.test(entry.coffeeTime))) ||
    (entry.followUps !== undefined && (
      !Array.isArray(entry.followUps) || entry.followUps.length > 10 || !entry.followUps.every(isValidFollowUp)
    ))) return false;
  const date = new Date(entry.date + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === entry.date &&
    Boolean(entry.tags.length || entry.note.trim() || entry.pulse !== undefined ||
      entry.temperature !== undefined || entry.followUpPulse !== undefined ||
      entry.glucose !== undefined || (entry.followUps && entry.followUps.length > 0));
}

function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
`;
