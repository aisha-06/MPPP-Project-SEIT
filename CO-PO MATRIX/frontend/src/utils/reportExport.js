const escapeHtml = (value) =>
  String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");

const toPercent = (value) => {
  const numeric = Number(value || 0);
  return numeric <= 1 ? Math.round(numeric * 100) : Math.round(numeric);
};

const getCorrelationLabel = (value) => {
  switch (Number(value || 0)) {
    case 3:
      return "Strong";
    case 2:
      return "Moderate";
    case 1:
      return "Low";
    default:
      return "None";
  }
};

const buildFallbackExplanation = (coText, poCode, value) => {
  const normalized = String(coText || "").toLowerCase();
  if (value === 3) {
    return `${poCode} is strongly mapped because the outcome directly emphasizes "${normalized}".`;
  }
  if (value === 2) {
    return `${poCode} is moderately mapped because the outcome contributes meaningfully to "${normalized}".`;
  }
  if (value === 1) {
    return `${poCode} is weakly mapped because the outcome touches "${normalized}" indirectly.`;
  }
  return `${poCode} has no meaningful alignment with this course outcome.`;
};

const buildMatrixTable = (entry) => {
  const headers = (entry.pos || []).map((po) => `<th>${escapeHtml(po)}</th>`).join("");
  const rows = (entry.cos || [])
    .map((co, rowIndex) => {
      const cells = (entry.matrixData?.[rowIndex] || [])
        .map((value) => `<td>${escapeHtml(value)}</td>`)
        .join("");
      return `<tr><th>${escapeHtml(`CO${rowIndex + 1}`)}</th><td>${escapeHtml(co)}</td>${cells}</tr>`;
    })
    .join("");

  return `
    <table>
      <thead>
        <tr>
          <th>CO</th>
          <th>Statement</th>
          ${headers}
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
};

const buildExplanationTables = (entry) =>
  (entry.cos || [])
    .map((co, rowIndex) => {
      const detailRows = (entry.matrixDetails?.[rowIndex] || [])
        .filter((item) => item?.po_code)
        .map((item) => {
          const level = Number(item.level || 0);
          const explanation =
            item.ai_explanation || buildFallbackExplanation(co, item.po_code, level);
          return `
            <tr>
              <td>${escapeHtml(item.po_code)}</td>
              <td>${escapeHtml(`${level} - ${getCorrelationLabel(level)}`)}</td>
              <td>${escapeHtml(`${toPercent(item.confidence)}%`)}</td>
              <td>${escapeHtml(explanation)}</td>
            </tr>
          `;
        })
        .join("");

      return `
        <section class="co-block">
          <h3>${escapeHtml(`CO${rowIndex + 1}`)}</h3>
          <p>${escapeHtml(co)}</p>
          <table>
            <thead>
              <tr>
                <th>PO</th>
                <th>Correlation</th>
                <th>Confidence</th>
                <th>Explanation</th>
              </tr>
            </thead>
            <tbody>${detailRows}</tbody>
          </table>
        </section>
      `;
    })
    .join("");

const buildOutcomesList = (entry) =>
  `
    <ol>
      ${(entry.cos || []).map((co) => `<li>${escapeHtml(co)}</li>`).join("")}
    </ol>
  `;

const buildHtml = ({ entry, title, notes, options }) => {
  const createdAt = entry.created_at
    ? new Date(entry.created_at).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Not available";

  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>${escapeHtml(title)}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 32px; color: #111827; }
          h1, h2 { margin-bottom: 8px; }
          h3 { margin: 18px 0 6px; }
          p, li { line-height: 1.5; }
          .meta { margin: 18px 0; padding: 16px; background: #f3f4f6; border-radius: 12px; }
          .meta strong { display: inline-block; width: 110px; }
          table { width: 100%; border-collapse: collapse; margin-top: 18px; }
          th, td { border: 1px solid #d1d5db; padding: 8px; text-align: center; }
          th:first-child, td:first-child, td:nth-child(2) { text-align: left; }
          .co-block { margin-top: 20px; page-break-inside: avoid; }
        </style>
      </head>
      <body>
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(notes || "Prepared from the saved MatrixHub workspace.")}</p>

        <div class="meta">
          <div><strong>Subject:</strong> ${escapeHtml(entry.subject)}</div>
          <div><strong>Branch:</strong> ${escapeHtml(entry.branch)}</div>
          <div><strong>Semester:</strong> ${escapeHtml(entry.semester)}</div>
          <div><strong>Generated:</strong> ${escapeHtml(createdAt)}</div>
          ${
            options.includeConfidence
              ? `<div><strong>Confidence:</strong> ${escapeHtml(
                  `${toPercent(entry.accuracy)}%`
                )}</div>`
              : ""
          }
          ${
            options.includeLanguage
              ? `<div><strong>Language:</strong> English explanation set from local UI rules</div>`
              : ""
          }
        </div>

        ${options.includeCOs ? `<h2>Course Outcomes</h2>${buildOutcomesList(entry)}` : ""}
        ${options.includeMatrix ? `<h2>CO-PO Matrix</h2>${buildMatrixTable(entry)}` : ""}
        ${options.includeExplanations ? `<h2>CO-PO Mapping Explanations</h2>${buildExplanationTables(entry)}` : ""}
      </body>
    </html>
  `;
};

const printHtmlDocument = (html) =>
  new Promise((resolve, reject) => {
    const iframe = document.createElement("iframe");
    const htmlBlob = new Blob([html], { type: "text/html" });
    const htmlUrl = URL.createObjectURL(htmlBlob);
    let settled = false;

    const cleanup = () => {
      window.setTimeout(() => {
        URL.revokeObjectURL(htmlUrl);
        iframe.remove();
      }, 1000);
    };

    const finish = (callback) => {
      if (settled) {
        return;
      }
      settled = true;
      callback();
      cleanup();
    };

    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    iframe.style.visibility = "hidden";

    iframe.onload = () => {
      const targetWindow = iframe.contentWindow;
      if (!targetWindow) {
        finish(() => reject(new Error("Unable to access the print window.")));
        return;
      }

      targetWindow.focus();
      window.setTimeout(() => {
        try {
          targetWindow.print();
          finish(resolve);
        } catch (error) {
          finish(() =>
            reject(new Error(error?.message || "Unable to open the print dialog for PDF export."))
          );
        }
      }, 300);
    };

    iframe.onerror = () => {
      finish(() => reject(new Error("Unable to prepare the report for PDF export.")));
    };

    document.body.appendChild(iframe);
    iframe.src = htmlUrl;
  });

export const exportMatrixReport = async ({ entry, title, notes, format, options }) => {
  const html = buildHtml({ entry, title, notes, options });

  if (format === "PDF") {
    await printHtmlDocument(html);
    return;
  }

  const blob = new Blob([html], { type: "application/msword" });
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.download = `${title.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "matrix-report"}.doc`;
  link.click();
  URL.revokeObjectURL(downloadUrl);
};
