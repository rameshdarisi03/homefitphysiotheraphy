import jsPDF from "jspdf";
import { PrescribedExercise } from "./exercisesDb";
import { CLINIC_BRAND } from "./clinicBranding";

// HomeFit Physiotherapy RGB Brand Tokens
const BLUE: [number, number, number] = [26, 75, 132]; // #1a4b84
const GREEN: [number, number, number] = [97, 166, 21]; // #61a615
const GREEN_DARK: [number, number, number] = [79, 138, 15]; // #4f8a0f
const INK: [number, number, number] = [15, 23, 42]; // #0f172a
const BODY: [number, number, number] = [51, 65, 85]; // #334155
const MUTED: [number, number, number] = [100, 116, 139]; // #64748b
const SUBTLE: [number, number, number] = [148, 163, 184]; // #94a3b8
const BORDER: [number, number, number] = [226, 232, 240]; // #e2e8f0
const SOFT_BLUE: [number, number, number] = [244, 247, 251]; // #f4f7fb
const SOFT_GREEN: [number, number, number] = [242, 249, 232]; // #f2f9e8
const ROSE: [number, number, number] = [225, 29, 72]; // #e11d48
const SOFT_ROSE: [number, number, number] = [255, 241, 242]; // #fff1f2
const AMBER: [number, number, number] = [180, 83, 9]; // #b45309
const SOFT_AMBER: [number, number, number] = [255, 251, 235]; // #fffbeb

function sanitizeTherapistName(raw?: string): string {
  const cleaned = (raw || "")
    .replace(/\bB\.?\s*P\.?\s*T\.?\b/gi, "")
    .replace(/\s*\(\s*\)\s*/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/^[,\s-]+|[,\s-]+$/g, "")
    .trim();
  if (!cleaned) return CLINIC_BRAND.billingDoctorName;
  if (/\bPT\b/i.test(cleaned)) return cleaned;
  return `${cleaned} (PT)`;
}

function drawTopAccentStripe(doc: jsPDF, pageWidth: number) {
  const blueWidth = pageWidth * 0.72;
  doc.setFillColor(BLUE[0], BLUE[1], BLUE[2]);
  doc.rect(0, 0, blueWidth, 6, "F");
  doc.setFillColor(GREEN[0], GREEN[1], GREEN[2]);
  doc.rect(blueWidth, 0, pageWidth - blueWidth, 6, "F");
}

function drawLetterhead(
  doc: jsPDF,
  pageWidth: number,
  rightTitle: string,
  rightSubtitle?: string,
  rightSubtitleColor: [number, number, number] = MUTED
): number {
  drawTopAccentStripe(doc, pageWidth);
  const y = 28;
  const margin = 36;

  // Logo
  try {
    doc.addImage(CLINIC_BRAND.logoBase64, "PNG", margin, y + 2, 46, 46);
  } catch (e) {
    console.warn("Could not render logo in PDF:", e);
  }

  // Two-tone wordmark: HOME (Blue) FIT (Green) PHYSIOTHERAPY (Blue)
  const wordX = margin + 56;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16.5);
  doc.setTextColor(BLUE[0], BLUE[1], BLUE[2]);
  doc.text("HOME", wordX, y + 18);
  const homeW = doc.getTextWidth("HOME");
  doc.setTextColor(GREEN[0], GREEN[1], GREEN[2]);
  doc.text("FIT", wordX + homeW, y + 18);
  const fitW = doc.getTextWidth("FIT");
  doc.setTextColor(BLUE[0], BLUE[1], BLUE[2]);
  doc.text(" PHYSIOTHERAPY", wordX + homeW + fitW, y + 18);

  // Tagline
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(GREEN_DARK[0], GREEN_DARK[1], GREEN_DARK[2]);
  doc.text(CLINIC_BRAND.tagline, wordX, y + 32);

  // Contact line (NO physical clinic street address)
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text(
    `Tel / WhatsApp: ${CLINIC_BRAND.phone}  |  ${CLINIC_BRAND.email}  |  Home-Visit Care, Bengaluru`,
    wordX,
    y + 44
  );

  // Right document title block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(BLUE[0], BLUE[1], BLUE[2]);
  doc.text(rightTitle, pageWidth - margin, y + 20, { align: "right" });

  if (rightSubtitle) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(rightSubtitleColor[0], rightSubtitleColor[1], rightSubtitleColor[2]);
    doc.text(rightSubtitle, pageWidth - margin, y + 34, { align: "right" });
  }

  // Hairline divider
  const lineY = y + 60;
  doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
  doc.setLineWidth(0.75);
  doc.line(margin, lineY, pageWidth - margin, lineY);

  return lineY + 18;
}

function drawFooter(doc: jsPDF, pageWidth: number, pageHeight: number, leftNote: string, rightNote: string) {
  const margin = 36;
  const lineY = pageHeight - 40;
  doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
  doc.setLineWidth(0.5);
  doc.line(margin, lineY, pageWidth - margin, lineY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(SUBTLE[0], SUBTLE[1], SUBTLE[2]);
  doc.text(leftNote, margin, pageHeight - 25);
  doc.text(rightNote, pageWidth - margin, pageHeight - 25, { align: "right" });

  // Matching slim 2-tone bottom accent stripe for a framed letterhead finish
  const blueWidth = pageWidth * 0.72;
  doc.setFillColor(BLUE[0], BLUE[1], BLUE[2]);
  doc.rect(0, pageHeight - 5, blueWidth, 5, "F");
  doc.setFillColor(GREEN[0], GREEN[1], GREEN[2]);
  doc.rect(blueWidth, pageHeight - 5, pageWidth - blueWidth, 5, "F");
}

function drawSectionHeading(doc: jsPDF, title: string, x: number, y: number) {
  // Small vertical green pill accent
  doc.setFillColor(GREEN[0], GREEN[1], GREEN[2]);
  doc.roundedRect(x, y - 8, 3, 11, 1.5, 1.5, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(BLUE[0], BLUE[1], BLUE[2]);
  doc.text(title.toUpperCase(), x + 9, y + 1);
}

export interface UnifiedPrescriptionParams {
  patientName: string;
  pid?: string;
  dateStr?: string; // DD-MM-YYYY or formatted string
  therapistName?: string;
  durationDays?: number;
  generalNotes?: string;
  consultationSummary?: string;
  modalitiesAdministered?: string;
  exercises?: PrescribedExercise[];
  // Clinical referral & safety parameters
  referringDoctor?: string;
  hospitalOrClinic?: string;
  prescriptionDate?: string;
  diagnosis?: string;
  precautionsAndRestrictions?: string;
  medicationsList?: string;
  providerAlerts?: string[];
  rawVerbatimTranscript?: string;
  soapNotes?: {
    subjective?: string;
    objective?: string;
    assessment?: string;
    plan?: string;
  };
}

export function formatToDDMMYYYY(dateInput?: any): string {
  let d = new Date();
  if (dateInput) {
    if (typeof dateInput === "object" && typeof dateInput.toDate === "function") {
      d = dateInput.toDate();
    } else {
      const parsed = new Date(dateInput);
      if (!isNaN(parsed.getTime())) {
        d = parsed;
      }
    }
  }
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  return `${day}_${month}_${year}`;
}

export function getPrescriptionFileName(patientName: string, dateInput?: any, _hasExercises: boolean = true): string {
  const cleanName = (patientName || "Patient").trim().replace(/[^a-zA-Z0-9]/g, "_");
  const dateStr = formatToDDMMYYYY(dateInput);
  return `prescription_${cleanName}_${dateStr}.pdf`;
}

export function buildUnifiedPrescriptionPdf(params: UnifiedPrescriptionParams): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 36;
  const contentWidth = pageWidth - margin * 2;

  const now = new Date();
  const displayDate =
    params.dateStr ||
    `${String(now.getDate()).padStart(2, "0")}-${String(now.getMonth() + 1).padStart(2, "0")}-${now.getFullYear()}`;
  const duration = params.durationDays || 14;
  const hasExercises = Boolean(params.exercises && params.exercises.length > 0);
  const treatingTherapist = sanitizeTherapistName(params.therapistName);

  // 1. Clean Industry-Standard Letterhead
  let y = drawLetterhead(
    doc,
    pageWidth,
    "PRESCRIPTION",
    `Date: ${displayDate}`,
    MUTED
  );

  // 2. Patient & Visit Metadata Card (with subtle top blue hairline accent)
  const metaHeight = 58;
  doc.setFillColor(SOFT_BLUE[0], SOFT_BLUE[1], SOFT_BLUE[2]);
  doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
  doc.setLineWidth(0.6);
  doc.roundedRect(margin, y, contentWidth, metaHeight, 6, 6, "FD");
  doc.setFillColor(BLUE[0], BLUE[1], BLUE[2]);
  doc.roundedRect(margin, y, contentWidth, 3, 1.5, 1.5, "F");

  const col1 = margin + 14;
  const col2 = margin + 195;
  const col3 = margin + 315;
  const col4 = margin + 415;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text("PATIENT NAME", col1, y + 19);
  doc.text("PATIENT ID", col2, y + 19);
  doc.text("TREATING THERAPIST", col3, y + 19);
  doc.text(hasExercises ? "DURATION" : "VISIT TYPE", col4, y + 19);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(INK[0], INK[1], INK[2]);
  doc.text((params.patientName || "Patient").slice(0, 28), col1, y + 36);
  doc.text(params.pid || "HF-1001", col2, y + 36);
  doc.setTextColor(BLUE[0], BLUE[1], BLUE[2]);
  doc.text(treatingTherapist.slice(0, 20), col3, y + 36);
  doc.setTextColor(GREEN_DARK[0], GREEN_DARK[1], GREEN_DARK[2]);
  doc.text(hasExercises ? `${duration} Days Plan` : "Home Visit", col4, y + 36);

  y += metaHeight + 18;

  // 3. Extract Verbatim Notes & Structured SOAP Notes
  const rawNotes = (params.consultationSummary || "").trim();
  let verbatimText = (params.rawVerbatimTranscript || "").trim();
  let soapBody = rawNotes;

  if (rawNotes.includes("=== EXACT DOCTOR'S WRITING (VERBATIM) ===")) {
    const parts = rawNotes.split(/===\s*STRUCTURED SOAP CLINICAL NOTE\s*===/i);
    if (parts.length > 1) {
      verbatimText = parts[0].replace(/===\s*EXACT DOCTOR'S WRITING \(VERBATIM\)\s*===/i, "").trim();
      soapBody = parts[1].trim();
    } else {
      const sIndex = rawNotes.search(/SUBJECTIVE:/i);
      if (sIndex > 0) {
        verbatimText = rawNotes
          .substring(0, sIndex)
          .replace(/===\s*EXACT DOCTOR'S WRITING \(VERBATIM\)\s*===/i, "")
          .trim();
        soapBody = rawNotes.substring(sIndex).trim();
      }
    }
  } else if (/SUBJECTIVE:/i.test(rawNotes)) {
    const sIndex = rawNotes.search(/SUBJECTIVE:/i);
    if (sIndex > 0) {
      const preText = rawNotes.substring(0, sIndex).trim();
      if (preText) {
        verbatimText = preText;
        soapBody = rawNotes.substring(sIndex).trim();
      }
    }
  }

  let referringDoctor = params.referringDoctor;
  let hospitalOrClinic = params.hospitalOrClinic;
  let prescriptionDate = params.prescriptionDate;

  if (!referringDoctor && verbatimText) {
    const docMatch = verbatimText.match(/(?:Doctor|Dr\.?|Physician):\s*([^\n\r]+)/i);
    if (docMatch) referringDoctor = docMatch[1].trim();
  }
  if (!hospitalOrClinic && verbatimText) {
    const hospMatch = verbatimText.match(/(?:Hospital|Clinic|Center|Centre):\s*([^\n\r]+)/i);
    if (hospMatch) hospitalOrClinic = hospMatch[1].trim();
  }
  if (!prescriptionDate && verbatimText) {
    const dateMatch = verbatimText.match(/(?:Date|Dated):\s*([^\n\r]+)/i);
    if (dateMatch) prescriptionDate = dateMatch[1].trim();
  }

  // 4. Optional Referring Physician strip
  if (referringDoctor || hospitalOrClinic) {
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
    doc.roundedRect(margin, y, contentWidth, 32, 5, 5, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
    doc.text("REFERRED BY:", margin + 12, y + 19);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(INK[0], INK[1], INK[2]);
    const refLine = [
      referringDoctor || "",
      hospitalOrClinic ? `(${hospitalOrClinic})` : "",
      prescriptionDate ? `• ${prescriptionDate}` : "",
    ]
      .filter(Boolean)
      .join(" ");
    doc.text(refLine, margin + 78, y + 19);

    y += 46;
  }

  // 5. Clinical Assessment Section
  drawSectionHeading(doc, "Clinical Assessment & Notes", margin, y);
  y += 14;

  if (verbatimText) {
    const vLines = doc.splitTextToSize(verbatimText, contentWidth - 28);
    const neededHeight = vLines.length * 11.5 + 28;
    if (y + neededHeight > pageHeight - 90) {
      if (neededHeight <= pageHeight - 130) {
        doc.addPage();
        drawTopAccentStripe(doc, pageWidth);
        y = 34;
      }
    }

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
    const drawH = Math.min(neededHeight, pageHeight - y - 70);
    doc.roundedRect(margin, y, contentWidth, Math.max(drawH, 40), 5, 5, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(BLUE[0], BLUE[1], BLUE[2]);
    doc.text("ORIGINAL CASE SHEET / REFERRAL NOTES (VERBATIM)", margin + 14, y + 14);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.2);
    doc.setTextColor(BODY[0], BODY[1], BODY[2]);
    let lineY = y + 27;
    for (let i = 0; i < vLines.length; i++) {
      if (lineY > pageHeight - 60) {
        doc.addPage();
        drawTopAccentStripe(doc, pageWidth);
        lineY = 36;
      }
      doc.text(vLines[i], margin + 14, lineY);
      lineY += 11.5;
    }
    y = lineY + 14;
  }

  const hasStructuredSoap =
    params.soapNotes || /SUBJECTIVE:|OBJECTIVE:|ASSESSMENT:|PLAN:/i.test(soapBody);

  if (hasStructuredSoap) {
    let subj = params.soapNotes?.subjective || "";
    let obj = params.soapNotes?.objective || "";
    let assess = params.soapNotes?.assessment || "";
    let plan = params.soapNotes?.plan || "";

    if (!subj && !obj && !assess && !plan && soapBody) {
      const sMatch = soapBody.match(/SUBJECTIVE:\s*([\s\S]*?)(?=(OBJECTIVE:|ASSESSMENT:|PLAN:|$))/i);
      const oMatch = soapBody.match(/OBJECTIVE:\s*([\s\S]*?)(?=(ASSESSMENT:|PLAN:|$))/i);
      const aMatch = soapBody.match(/ASSESSMENT:\s*([\s\S]*?)(?=(PLAN:|$))/i);
      const pMatch = soapBody.match(/PLAN:\s*([\s\S]*?)$/i);

      subj = sMatch ? sMatch[1].trim() : "";
      obj = oMatch ? oMatch[1].trim() : "";
      assess = aMatch ? aMatch[1].trim() : "";
      plan = pMatch ? pMatch[1].trim() : "";
    }

    const soapSections = [
      { key: "S", label: "SUBJECTIVE COMPLAINTS & HISTORY", text: subj, bg: [255, 255, 255] },
      { key: "O", label: "OBJECTIVE EXAMINATION & ROM", text: obj, bg: SOFT_BLUE },
      { key: "A", label: "CLINICAL ASSESSMENT & DIAGNOSIS", text: assess || params.diagnosis || "", bg: [255, 255, 255] },
      { key: "P", label: "PLAN OF CARE & MODALITIES", text: plan || params.modalitiesAdministered || "", bg: SOFT_GREEN },
    ];

    soapSections.forEach((sec) => {
      if (!sec.text) return;
      const textLines = doc.splitTextToSize(sec.text, contentWidth - 48);
      const secHeight = textLines.length * 11.5 + 24;

      if (y + secHeight > pageHeight - 90) {
        doc.addPage();
        drawTopAccentStripe(doc, pageWidth);
        y = 34;
      }

      doc.setFillColor(sec.bg[0], sec.bg[1], sec.bg[2]);
      doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
      doc.roundedRect(margin, y, contentWidth, secHeight, 5, 5, "FD");

      // Badge pill for S / O / A / P
      doc.setFillColor(BLUE[0], BLUE[1], BLUE[2]);
      doc.roundedRect(margin + 10, y + 10, 18, 18, 4, 4, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      doc.text(sec.key, margin + 19, y + 22, { align: "center" });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.2);
      doc.setTextColor(BLUE[0], BLUE[1], BLUE[2]);
      doc.text(sec.label, margin + 36, y + 16);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(BODY[0], BODY[1], BODY[2]);
      doc.text(textLines, margin + 36, y + 29);

      y += secHeight + 8;
    });
  } else if (!verbatimText) {
    const bodyText =
      rawNotes ||
      (params.modalitiesAdministered ? `Modalities: ${params.modalitiesAdministered}` : "") ||
      (params.generalNotes || "") ||
      "Comprehensive physiotherapy evaluation and home-visit treatment plan recorded.";
    const lines = doc.splitTextToSize(bodyText, contentWidth - 36);
    const hasDiag = Boolean(params.diagnosis);
    const diagOffset = hasDiag ? 22 : 0;
    const boxHeight = Math.max(lines.length * 13 + 28 + diagOffset, hasDiag ? 70 : 50);

    if (y + boxHeight > pageHeight - 90) {
      doc.addPage();
      drawTopAccentStripe(doc, pageWidth);
      y = 34;
    }

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
    doc.setLineWidth(0.6);
    doc.roundedRect(margin, y, contentWidth, boxHeight, 6, 6, "FD");

    // Subtle green left accent bar
    doc.setFillColor(GREEN[0], GREEN[1], GREEN[2]);
    doc.roundedRect(margin, y + 8, 3.5, boxHeight - 16, 1.5, 1.5, "F");

    let textY = y + 20;
    if (hasDiag) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.2);
      doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
      doc.text("DIAGNOSIS / SERVICE:", margin + 16, textY);
      const labelW = doc.getTextWidth("DIAGNOSIS / SERVICE:  ");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.8);
      doc.setTextColor(BLUE[0], BLUE[1], BLUE[2]);
      doc.text(String(params.diagnosis), margin + 16 + labelW, textY);
      doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
      doc.setLineWidth(0.4);
      doc.line(margin + 16, textY + 7, pageWidth - margin - 16, textY + 7);
      textY += 22;
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(INK[0], INK[1], INK[2]);
    doc.text(lines, margin + 16, textY);
    y += boxHeight + 16;
  }

  // 6. Provider Notes & Reminders (cohesive Royal Blue palette — no clashing red alarm box)
  const alerts = params.providerAlerts || [];
  const precautions = params.precautionsAndRestrictions || "";
  if (precautions || alerts.length > 0) {
    const alertLines: string[] = [];
    if (precautions) alertLines.push(`Precautions: ${precautions}`);
    alerts.forEach((alt) => alertLines.push(`• ${alt}`));
    const splitAlerts = doc.splitTextToSize(alertLines.join("\n"), contentWidth - 36);
    const alertH = splitAlerts.length * 12.5 + 28;

    if (y + alertH > pageHeight - 90) {
      doc.addPage();
      drawTopAccentStripe(doc, pageWidth);
      y = 34;
    }

    doc.setFillColor(SOFT_BLUE[0], SOFT_BLUE[1], SOFT_BLUE[2]);
    doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
    doc.setLineWidth(0.6);
    doc.roundedRect(margin, y, contentWidth, alertH, 6, 6, "FD");

    // Cohesive Royal Blue left accent bar
    doc.setFillColor(BLUE[0], BLUE[1], BLUE[2]);
    doc.roundedRect(margin, y + 8, 3.5, alertH - 16, 1.5, 1.5, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(BLUE[0], BLUE[1], BLUE[2]);
    doc.text("PROVIDER NOTES & REMINDERS", margin + 16, y + 16);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(BODY[0], BODY[1], BODY[2]);
    doc.text(splitAlerts, margin + 16, y + 30);
    y += alertH + 16;
  }

  // 7. Prescribed Exercises Table (only if prescribed)
  if (hasExercises) {
    if (y > pageHeight - 150) {
      doc.addPage();
      drawTopAccentStripe(doc, pageWidth);
      y = 34;
    }

    drawSectionHeading(doc, "Rx • Prescribed Home Exercises", margin, y);
    y += 14;

    // Clean Royal Blue Table Header
    doc.setFillColor(BLUE[0], BLUE[1], BLUE[2]);
    doc.roundedRect(margin, y, contentWidth, 24, 4, 4, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.text("#", margin + 12, y + 15);
    doc.text("EXERCISE", margin + 32, y + 15);
    doc.text("CATEGORY", margin + 235, y + 15);
    doc.text("SETS × REPS / HOLD", margin + 345, y + 15);
    doc.text("FREQUENCY", pageWidth - margin - 12, y + 15, { align: "right" });

    y += 24;

    const exercises = params.exercises || [];
    exercises.forEach((ex, idx) => {
      if (y > pageHeight - 90) {
        doc.addPage();
        drawTopAccentStripe(doc, pageWidth);
        y = 34;
      }

      const rowH = 26;
      doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
      doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
      doc.setLineWidth(0.4);
      doc.rect(margin, y, contentWidth, rowH, "FD");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.2);
      doc.setTextColor(BLUE[0], BLUE[1], BLUE[2]);
      doc.text(String(idx + 1), margin + 12, y + 16);

      doc.setTextColor(INK[0], INK[1], INK[2]);
      doc.text((ex.title || "Exercise").slice(0, 36), margin + 32, y + 16);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
      doc.text((ex.category || "General").slice(0, 18), margin + 235, y + 16);

      doc.setFont("helvetica", "bold");
      doc.setTextColor(GREEN_DARK[0], GREEN_DARK[1], GREEN_DARK[2]);
      doc.text(`${ex.sets || 3} × ${ex.repsOrHold || "10 reps"}`, margin + 345, y + 16);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
      doc.text("Twice Daily", pageWidth - margin - 12, y + 16, { align: "right" });

      y += rowH;
    });

    y += 14;
  }

  // 8. Digital Signature & Review Block
  if (y > pageHeight - 115) {
    doc.addPage();
    drawTopAccentStripe(doc, pageWidth);
    y = 34;
  }

  // Left: Review tip pill
  doc.setFillColor(SOFT_GREEN[0], SOFT_GREEN[1], SOFT_GREEN[2]);
  doc.setDrawColor(205, 228, 170);
  doc.roundedRect(margin, y + 8, 290, 48, 6, 6, "FD");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(GREEN_DARK[0], GREEN_DARK[1], GREEN_DARK[2]);
  doc.text(hasExercises ? "FOLLOW-UP & RECOVERY GUIDANCE" : "FOLLOW-UP NOTE", margin + 12, y + 24);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(BODY[0], BODY[1], BODY[2]);
  const reviewMsg = hasExercises
    ? `Continue this ${duration}-day home protocol daily. Contact us immediately if pain increases.`
    : "Follow therapist guidance and reach out anytime for your next scheduled home visit.";
  doc.text(doc.splitTextToSize(reviewMsg, 266), margin + 12, y + 36);

  // Right: Treating Physiotherapist Signature Block (NO BPT)
  const sigX = pageWidth - margin - 190;
  doc.setDrawColor(BLUE[0], BLUE[1], BLUE[2]);
  doc.setLineWidth(0.75);
  doc.line(sigX, y + 26, pageWidth - margin, y + 26);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(BLUE[0], BLUE[1], BLUE[2]);
  doc.text(treatingTherapist, pageWidth - margin, y + 39, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text("PT • Certified Physiotherapist | HomeFit Physiotherapy", pageWidth - margin, y + 50, {
    align: "right",
  });

  // 9. Footer
  drawFooter(
    doc,
    pageWidth,
    pageHeight,
    `${CLINIC_BRAND.name} • ${CLINIC_BRAND.tagline} • ${CLINIC_BRAND.phone}`,
    "Digitally Issued Prescription"
  );

  return doc;
}

export interface UnifiedInvoiceParams {
  invoiceNumber: string;
  patientName: string;
  patientId?: string;
  patientEmail?: string;
  patientPhone?: string;
  clinicAddress?: string;
  clinicPhone?: string;
  therapistName?: string;
  serviceDate?: string;
  dueDate?: string;
  status?: string;
  paymentMethod?: string;
  items?: Array<{
    description: string;
    quantity: number;
    unitPrice?: number;
    rate?: number;
    amount: number;
  }>;
  subtotal?: number;
  taxRate?: number;
  taxAmount?: number;
  discount?: number;
  totalAmount?: number;
  currency?: string;
  notes?: string;
  voidReason?: string;
  replacesInvoiceNumber?: string;
  replacedByInvoiceNumber?: string;
}

export function getInvoiceFileName(patientName: string, dateInput?: any): string {
  const cleanName = (patientName || "Patient").trim().replace(/[^a-zA-Z0-9]/g, "_");
  const dateStr = formatToDDMMYYYY(dateInput);
  return `invoice_${cleanName}_${dateStr}.pdf`;
}

export function buildUnifiedInvoicePdf(params: UnifiedInvoiceParams): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 36;
  const contentWidth = pageWidth - margin * 2;

  const isPaid = (params.status || "PAID").toLowerCase() === "paid";
  const isVoid =
    (params.status || "").toLowerCase() === "voided" ||
    (params.status || "").toLowerCase() === "cancelled";

  const cleanInv = (params.invoiceNumber || "HF-INV-001").replace(/^#+/, "");
  const cleanReplaces = (params.replacesInvoiceNumber || "").replace(/^#+/, "");
  const cleanReplacedBy = (params.replacedByInvoiceNumber || "").replace(/^#+/, "");

  // Invoices are ALWAYS billed from Dr. Sourav (PT)
  const billingFrom = CLINIC_BRAND.billingDoctorName;

  // 1. Clean Industry-Standard Letterhead (NO clinic street address)
  const rightSubtitle = isVoid
    ? `#${cleanInv} • CANCELLED`
    : cleanReplaces
    ? `#${cleanInv} • Replaces ${cleanReplaces}`
    : `#${cleanInv}`;

  let y = drawLetterhead(
    doc,
    pageWidth,
    "INVOICE",
    rightSubtitle,
    isVoid ? ROSE : GREEN_DARK
  );

  // 2. Three-Column Invoice Meta Card
  const metaH = 68;
  doc.setFillColor(SOFT_BLUE[0], SOFT_BLUE[1], SOFT_BLUE[2]);
  doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
  doc.setLineWidth(0.6);
  doc.roundedRect(margin, y, contentWidth, metaH, 6, 6, "FD");

  const c1 = margin + 14;
  const c2 = margin + 215;
  const c3 = margin + 390;

  // Col 1: Billed To
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text("BILLED TO", c1, y + 18);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(INK[0], INK[1], INK[2]);
  doc.text((params.patientName || "Valued Patient").slice(0, 28), c1, y + 33);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.8);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  const pLine = [params.patientId ? `ID: ${params.patientId}` : "", params.patientPhone || ""]
    .filter(Boolean)
    .join("  •  ");
  doc.text(pLine || "Home-Visit Patient", c1, y + 47);

  // Col 2: Billed By (ALWAYS Dr. Sourav (PT)) & Date
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text("BILLED BY", c2, y + 18);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(BLUE[0], BLUE[1], BLUE[2]);
  doc.text(billingFrom, c2, y + 33);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text(
    `Service Date: ${params.serviceDate || new Date().toISOString().split("T")[0]}`,
    c2,
    y + 47
  );

  // Col 3: Status Badge
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text("PAYMENT STATUS", c3, y + 18);

  if (isPaid) {
    doc.setFillColor(SOFT_GREEN[0], SOFT_GREEN[1], SOFT_GREEN[2]);
    doc.setDrawColor(195, 224, 155);
    doc.roundedRect(c3, y + 24, 118, 20, 4, 4, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.setTextColor(GREEN_DARK[0], GREEN_DARK[1], GREEN_DARK[2]);
    doc.text(`PAID • ${params.paymentMethod || "UPI"}`, c3 + 59, y + 37, { align: "center" });
  } else if (isVoid) {
    doc.setFillColor(SOFT_ROSE[0], SOFT_ROSE[1], SOFT_ROSE[2]);
    doc.setDrawColor(254, 205, 211);
    doc.roundedRect(c3, y + 24, 118, 20, 4, 4, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(ROSE[0], ROSE[1], ROSE[2]);
    doc.text("CANCELLED / VOID", c3 + 59, y + 37, { align: "center" });
  } else {
    doc.setFillColor(SOFT_AMBER[0], SOFT_AMBER[1], SOFT_AMBER[2]);
    doc.setDrawColor(253, 230, 138);
    doc.roundedRect(c3, y + 24, 118, 20, 4, 4, "FD");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.setTextColor(AMBER[0], AMBER[1], AMBER[2]);
    doc.text(`PENDING • ${params.paymentMethod || "Due"}`, c3 + 59, y + 37, { align: "center" });
  }

  if (params.dueDate) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
    doc.text(`Due: ${params.dueDate}`, c3, y + 56);
  }

  y += metaH + 20;

  // 3. Line Items Table Header
  doc.setFillColor(BLUE[0], BLUE[1], BLUE[2]);
  doc.roundedRect(margin, y, contentWidth, 26, 4, 4, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.8);
  doc.text("SERVICE / DESCRIPTION", margin + 14, y + 16);
  doc.text("QTY", margin + 310, y + 16, { align: "center" });
  doc.text("RATE (INR)", margin + 405, y + 16, { align: "right" });
  doc.text("AMOUNT (INR)", pageWidth - margin - 14, y + 16, { align: "right" });

  y += 26;

  // 4. Line Items Rows
  const items =
    params.items && params.items.length > 0
      ? params.items
      : [
          {
            description: params.notes || "Home-Visit Physiotherapy Session",
            quantity: 1,
            unitPrice: params.totalAmount || 0,
            amount: params.totalAmount || 0,
          },
        ];

  let calculatedSubtotal = 0;
  items.forEach((item, idx) => {
    const rowH = 28;
    doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
    doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
    doc.setLineWidth(0.4);
    doc.rect(margin, y, contentWidth, rowH, "FD");

    const qty = Number(item.quantity) || 1;
    const rate = Number(item.unitPrice || item.rate || (item.amount ? item.amount / qty : 0));
    const amt = Number(item.amount || qty * rate);
    calculatedSubtotal += amt;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.8);
    doc.setTextColor(INK[0], INK[1], INK[2]);
    doc.text((item.description || "Physiotherapy Service").slice(0, 52), margin + 14, y + 17);

    doc.setTextColor(BODY[0], BODY[1], BODY[2]);
    doc.text(String(qty), margin + 310, y + 17, { align: "center" });
    doc.text(`Rs. ${rate.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`, margin + 405, y + 17, {
      align: "right",
    });

    doc.setFont("helvetica", "bold");
    doc.setTextColor(INK[0], INK[1], INK[2]);
    doc.text(`Rs. ${amt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`, pageWidth - margin - 14, y + 17, {
      align: "right",
    });

    y += rowH;
  });

  const subtotal = params.subtotal !== undefined ? Number(params.subtotal) : calculatedSubtotal;
  const taxRate = Number(params.taxRate) || 0;
  const taxAmount =
    params.taxAmount !== undefined ? Number(params.taxAmount) : (subtotal * taxRate) / 100;
  const discount = Number(params.discount) || 0;
  const finalTotal =
    params.totalAmount !== undefined
      ? Number(params.totalAmount)
      : Math.max(subtotal + taxAmount - discount, 0);

  y += 18;

  // 5. Notes (Left) + Totals Card (Right)
  const summaryY = y;
  const notesText = [
    isVoid && params.voidReason ? `VOID REASON: ${params.voidReason}` : "",
    isVoid && cleanReplacedBy ? `Replaced by invoice ${cleanReplacedBy}.` : "",
    params.notes?.trim(),
    cleanReplaces ? `Replaces cancelled invoice ${cleanReplaces}.` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  if (notesText) {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
    doc.roundedRect(margin, summaryY, 260, 82, 6, 6, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(BLUE[0], BLUE[1], BLUE[2]);
    doc.text("NOTES & DETAILS", margin + 12, summaryY + 16);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(BODY[0], BODY[1], BODY[2]);
    doc.text(doc.splitTextToSize(notesText, 236), margin + 12, summaryY + 30);
  }

  // Right: Totals Card
  const calcX = pageWidth - margin - 235;
  const calcW = 235;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(BORDER[0], BORDER[1], BORDER[2]);
  doc.roundedRect(calcX, summaryY, calcW, discount > 0 ? 104 : 88, 6, 6, "FD");

  let cY = summaryY + 18;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text("Subtotal", calcX + 14, cY);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(INK[0], INK[1], INK[2]);
  doc.text(`Rs. ${subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`, calcX + calcW - 14, cY, {
    align: "right",
  });

  cY += 16;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  if (taxRate > 0) {
    doc.text(`GST / Tax (${taxRate}%)`, calcX + 14, cY);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(INK[0], INK[1], INK[2]);
    doc.text(`+ Rs. ${taxAmount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`, calcX + calcW - 14, cY, {
      align: "right",
    });
  } else {
    doc.text("GST / Tax", calcX + 14, cY);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(GREEN_DARK[0], GREEN_DARK[1], GREEN_DARK[2]);
    doc.text("Exempt (0%)", calcX + calcW - 14, cY, { align: "right" });
  }

  if (discount > 0) {
    cY += 16;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
    doc.text("Discount", calcX + 14, cY);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(ROSE[0], ROSE[1], ROSE[2]);
    doc.text(`- Rs. ${discount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`, calcX + calcW - 14, cY, {
      align: "right",
    });
  }

  // Total Highlight Banner
  cY += 16;
  if (isVoid) {
    doc.setFillColor(SOFT_ROSE[0], SOFT_ROSE[1], SOFT_ROSE[2]);
    doc.roundedRect(calcX + 8, cY - 10, calcW - 16, 28, 5, 5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(ROSE[0], ROSE[1], ROSE[2]);
    doc.text("VOIDED AMOUNT", calcX + 16, cY + 7);
    doc.setFontSize(10);
    doc.text("Rs. 0.00", calcX + calcW - 16, cY + 7, { align: "right" });
  } else {
    doc.setFillColor(BLUE[0], BLUE[1], BLUE[2]);
    doc.roundedRect(calcX + 8, cY - 10, calcW - 16, 28, 5, 5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(220, 232, 248);
    doc.text(isPaid ? "TOTAL PAID" : "TOTAL DUE", calcX + 16, cY + 7);
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text(`Rs. ${finalTotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`, calcX + calcW - 16, cY + 7, {
      align: "right",
    });
  }

  // Authorized Signatory (Dr. Sourav (PT))
  const sigY = summaryY + 135;
  const sigX = pageWidth - margin - 190;
  doc.setDrawColor(BLUE[0], BLUE[1], BLUE[2]);
  doc.setLineWidth(0.75);
  doc.line(sigX, sigY, pageWidth - margin, sigY);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(BLUE[0], BLUE[1], BLUE[2]);
  doc.text(billingFrom, pageWidth - margin, sigY + 13, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);
  doc.setTextColor(MUTED[0], MUTED[1], MUTED[2]);
  doc.text(`Authorized Signatory  •  ${CLINIC_BRAND.name}`, pageWidth - margin, sigY + 24, {
    align: "right",
  });

  // Voided Watermark
  if (isVoid) {
    try {
      doc.saveGraphicsState();
      doc.setTextColor(254, 205, 211);
      doc.setFontSize(52);
      doc.setFont("helvetica", "bold");
      doc.text("CANCELLED / VOIDED", pageWidth / 2, 430, { align: "center", angle: 30 });
      doc.restoreGraphicsState();
    } catch {
      doc.setTextColor(254, 205, 211);
      doc.setFontSize(34);
      doc.setFont("helvetica", "bold");
      doc.text("*** CANCELLED / VOIDED ***", pageWidth / 2, 430, { align: "center" });
    }
  }

  // 6. Footer
  drawFooter(
    doc,
    pageWidth,
    pageHeight,
    `${CLINIC_BRAND.name} • ${CLINIC_BRAND.tagline} • ${CLINIC_BRAND.phone}`,
    `Invoice #${cleanInv} • Computer Generated`
  );

  return doc;
}
