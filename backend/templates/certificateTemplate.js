const PDFDocument = require("pdfkit");

exports.generateCertificatePDF = async ({ studentName, courseTitle, date }) => {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument();
    const buffers = [];

    doc.on("data", buffers.push.bind(buffers));
    doc.on("end", () => resolve(Buffer.concat(buffers)));
    doc.on("error", reject);

    // Title
    doc.font("Helvetica-Bold").fontSize(28).fillColor("#2d3436")
      .text("Certificate of Completion", { align: "center" });
    doc.moveDown();

    // Student name
    doc.fontSize(18).fillColor("black").text(`This certifies that`, { align: "center" });
    doc.moveDown();
    doc.fontSize(22).fillColor("#0984e3").text(studentName.toUpperCase(), { align: "center" });
    doc.moveDown();

    // Course title
    doc.fontSize(18).fillColor("black").text(`has successfully completed the course:`, { align: "center" });
    doc.moveDown();
    doc.fontSize(22).fillColor("#00b894").text(courseTitle, { align: "center" });
    doc.moveDown();

    // Date
    doc.fontSize(16).fillColor("black")
      .text(`Date: ${date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}`, { align: "center" });

    // Signature line
    doc.moveDown(4);
    doc.fontSize(14).text("__________________________", { align: "center" });
    doc.text("Authorized Signature", { align: "center" });

    doc.end();
  });
};