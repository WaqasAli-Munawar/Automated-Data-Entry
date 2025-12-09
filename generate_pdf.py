from fpdf import FPDF

class PDF(FPDF):
    def header(self):
        self.set_font('Arial', 'B', 15)
        self.cell(80)
        self.cell(30, 10, 'INVOICE', 0, 0, 'C')
        self.ln(20)

    def footer(self):
        self.set_y(-15)
        self.set_font('Arial', 'I', 8)
        self.cell(0, 10, 'Page ' + str(self.page_no()) + '/{nb}', 0, 0, 'C')

pdf = PDF()
pdf.alias_nb_pages()
pdf.add_page()
pdf.set_font('Arial', '', 12)

# Invoice Details
pdf.cell(0, 10, 'Invoice Number: INV-2025-001', 0, 1)
pdf.cell(0, 10, 'Date: December 09, 2025', 0, 1)
pdf.ln(10)

# Company Details (Source)
pdf.set_font('Arial', 'B', 12)
pdf.cell(0, 10, 'From:', 0, 1)
pdf.set_font('Arial', '', 12)
pdf.cell(0, 10, 'Acme Corp', 0, 1)
pdf.cell(0, 10, '123 Innovation Dr, Tech City, CA 94000', 0, 1)
pdf.cell(0, 10, 'Tax ID: US-987654321', 0, 1)
pdf.cell(0, 10, 'Contact: John Doe (john@acme.com)', 0, 1)
pdf.ln(10)

# Bill To
pdf.set_font('Arial', 'B', 12)
pdf.cell(0, 10, 'Bill To:', 0, 1)
pdf.set_font('Arial', '', 12)
pdf.cell(0, 10, 'Client Services Inc.', 0, 1)
pdf.cell(0, 10, '456 Market St, San Francisco, CA 94105', 0, 1)
pdf.ln(20)

# Line Items
pdf.set_font('Arial', 'B', 12)
pdf.cell(100, 10, 'Description', 1)
pdf.cell(40, 10, 'Quantity', 1)
pdf.cell(50, 10, 'Amount', 1)
pdf.ln()

pdf.set_font('Arial', '', 12)
pdf.cell(100, 10, 'Consulting Services', 1)
pdf.cell(40, 10, '10 hrs', 1)
pdf.cell(50, 10, '$1,500.00', 1)
pdf.ln()

pdf.cell(100, 10, 'Software License', 1)
pdf.cell(40, 10, '1', 1)
pdf.cell(50, 10, '$11,000.00', 1)
pdf.ln()

# Total
pdf.ln(5)
pdf.set_font('Arial', 'B', 12)
pdf.cell(140, 10, 'Total Amount:', 0)
pdf.cell(50, 10, '$12,500.00', 0)

pdf.output('/home/ubuntu/data_automation_demo/client/public/dummy_invoice.pdf', 'F')
