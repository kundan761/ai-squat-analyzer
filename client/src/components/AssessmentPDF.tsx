
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface AssessmentPDFProps {
  assessment: any;
}

export default function AssessmentPDF({
  assessment,
}: AssessmentPDFProps) {
  const downloadPDF = () => {
    if (!assessment) return;

    const doc = new jsPDF();

    const technique = assessment.techniqueAssessment ?? {};

    const score =
      technique.overallScore ?? assessment.overallScore ?? null;

    const totalReps =
      technique.totalReps ?? assessment.totalReps ?? 0;

    const criteria = technique.criteria ?? [];

    const repAssessments = assessment.assessments ?? [];

    const recommendations =
      technique.recommendations ??
      assessment.recommendations ??
      [];

    const createdAt =
      technique.createdAt ??
      assessment.createdAt ??
      new Date().toISOString();

    const formatDate = (date: string) => {
      const parsed = new Date(date);

      return Number.isNaN(parsed.getTime())
        ? "Not available"
        : parsed.toLocaleString();
    };

    const formatValue = (
      value: number | null | undefined,
      unit = ""
    ) => {
      if (value === null || value === undefined) {
        return "Not available";
      }

      return `${value}${unit ? ` ${unit}` : ""}`;
    };

    // Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("AI SQUAT ANALYZER", 14, 20);

    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text("Squat Technique Assessment Report", 14, 28);

    doc.setDrawColor(180, 220, 90);
    doc.line(14, 33, 196, 33);

    // Assessment information
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Assessment Overview", 14, 43);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    doc.text(
      `Assessment Date: ${formatDate(createdAt)}`,
      14,
      51
    );

    doc.text(
      `Video ID: ${assessment.videoId ?? "Not available"}`,
      14,
      58
    );

    doc.text(`Total Repetitions: ${totalReps}`, 14, 65);

    doc.setFont("helvetica", "bold");
    doc.text(
      `Overall Score: ${
        score !== null ? `${score}/100` : "Not available"
      }`,
      14,
      75
    );

    // Summary
    const summary =
      technique.summary ??
      assessment.summary ??
      "No assessment summary available.";

    doc.setFont("helvetica", "bold");
    doc.text("Assessment Summary", 14, 88);

    doc.setFont("helvetica", "normal");

    const summaryLines = doc.splitTextToSize(
      summary,
      180
    );

    doc.text(summaryLines, 14, 95);

    let currentY = 95 + summaryLines.length * 5 + 8;

    // Technique criteria
    if (criteria.length > 0) {
      doc.setFont("helvetica", "bold");
      doc.text("Technique Assessment", 14, currentY);

      currentY += 5;

      autoTable(doc, {
        startY: currentY,
        head: [
          [
            "Criterion",
            "Status",
            "Score",
            "Measurement",
            "Details",
          ],
        ],
        body: criteria.map((criterion: any) => [
          criterion.name ?? "Unknown",
          criterion.status ?? "Not available",
          criterion.score === null ||
          criterion.score === undefined
            ? "N/A"
            : `${criterion.score}/100`,
          formatValue(
            criterion.measuredValue,
            criterion.measuredUnit ?? ""
          ),
          criterion.message ?? "",
        ]),
        theme: "grid",
        styles: {
          fontSize: 8,
          cellPadding: 3,
          overflow: "linebreak",
        },
        headStyles: {
          fillColor: [40, 55, 35],
          textColor: [255, 255, 255],
        },
      });

      currentY =
        (doc as any).lastAutoTable.finalY + 12;
    }

    // Individual repetition results
    if (repAssessments.length > 0) {
      if (currentY > 245) {
        doc.addPage();
        currentY = 20;
      }

      doc.setFont("helvetica", "bold");
      doc.text("Individual Repetition Results", 14, currentY);

      currentY += 5;

      const repRows: any[] = [];

      repAssessments.forEach((rep: any) => {
        const metrics = rep.metrics ?? [];

        if (metrics.length === 0) {
          repRows.push([
            `Rep ${rep.repNumber ?? "-"}`,
            rep.overallStatus ?? "-",
            "No measurements",
            "",
          ]);
          return;
        }

        metrics.forEach((metric: any) => {
          repRows.push([
            `Rep ${rep.repNumber ?? "-"}`,
            rep.overallStatus ?? "-",
            metric.name ?? "-",
            `${formatValue(metric.value, metric.unit)} | ${
              metric.status ?? "-"
            }`,
          ]);
        });
      });

      autoTable(doc, {
        startY: currentY,
        head: [
          ["Repetition", "Overall Status", "Metric", "Result"],
        ],
        body: repRows,
        theme: "grid",
        styles: {
          fontSize: 8,
          cellPadding: 3,
        },
        headStyles: {
          fillColor: [40, 55, 35],
          textColor: [255, 255, 255],
        },
      });

      currentY =
        (doc as any).lastAutoTable.finalY + 12;
    }

    // Recommendations
    if (recommendations.length > 0) {
      if (currentY > 245) {
        doc.addPage();
        currentY = 20;
      }

      doc.setFont("helvetica", "bold");
      doc.text("Recommendations", 14, currentY);

      currentY += 8;

      doc.setFont("helvetica", "normal");

      recommendations.forEach(
        (recommendation: string, index: number) => {
          const lines = doc.splitTextToSize(
            `${index + 1}. ${recommendation}`,
            180
          );

          if (currentY + lines.length * 5 > 275) {
            doc.addPage();
            currentY = 20;
          }

          doc.text(lines, 14, currentY);
          currentY += lines.length * 5 + 3;
        }
      );
    }

    // Footer on every page
    const pageCount = doc.getNumberOfPages();

    for (let page = 1; page <= pageCount; page++) {
      doc.setPage(page);

      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(120);

      doc.text(
        "AI Squat Analyzer | Generated Assessment Report",
        14,
        288
      );

      doc.text(
        `Page ${page} of ${pageCount}`,
        175,
        288
      );
    }

    const filename = `squat-assessment-${
      assessment.videoId ?? "report"
    }.pdf`;

    doc.save(filename);
  };

  return (
    <button
      type="button"
      className="download-pdf-button"
      onClick={downloadPDF}
      disabled={!assessment}
    >
      Download PDF Report
    </button>
  );
}
