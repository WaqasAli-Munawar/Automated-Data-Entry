from fpdf import FPDF
import os

OUTPUT_DIR = '/home/ubuntu/data_automation_demo/client/public'

class BasePDF(FPDF):
    def footer(self):
        self.set_y(-15)
        self.set_font('Arial', 'I', 8)
        self.cell(0, 10, 'Page ' + str(self.page_no()) + '/{nb}', 0, 0, 'C')

def create_invoice(filename, company, address, tax_id, contact, amount, items):
    pdf = BasePDF()
    pdf.alias_nb_pages()
    pdf.add_page()
    
    # Header
    pdf.set_font('Arial', 'B', 20)
    pdf.cell(0, 10, 'INVOICE', 0, 1, 'R')
    pdf.set_font('Arial', '', 10)
    pdf.cell(0, 10, 'Invoice #: INV-2025-X', 0, 1, 'R')
    pdf.ln(10)

    # From
    pdf.set_font('Arial', 'B', 12)
    pdf.cell(0, 10, company, 0, 1)
    pdf.set_font('Arial', '', 10)
    pdf.cell(0, 5, address, 0, 1)
    if tax_id:
        pdf.cell(0, 5, f'Tax ID: {tax_id}', 0, 1)
    pdf.cell(0, 5, f'Contact: {contact}', 0, 1)
    pdf.ln(10)

    # Bill To
    pdf.set_font('Arial', 'B', 12)
    pdf.cell(0, 10, 'Bill To:', 0, 1)
    pdf.set_font('Arial', '', 10)
    pdf.cell(0, 5, 'Client Services Inc.', 0, 1)
    pdf.ln(10)

    # Items
    pdf.set_font('Arial', 'B', 10)
    pdf.cell(100, 10, 'Description', 1)
    pdf.cell(30, 10, 'Qty', 1)
    pdf.cell(40, 10, 'Amount', 1)
    pdf.ln()
    
    pdf.set_font('Arial', '', 10)
    for item in items:
        pdf.cell(100, 10, item[0], 1)
        pdf.cell(30, 10, str(item[1]), 1)
        pdf.cell(40, 10, item[2], 1)
        pdf.ln()

    # Total
    pdf.ln(5)
    pdf.set_font('Arial', 'B', 12)
    pdf.cell(130, 10, 'Total:', 0, 0, 'R')
    pdf.cell(40, 10, amount, 0, 1, 'R')

    pdf.output(os.path.join(OUTPUT_DIR, filename), 'F')

def create_tax_form(filename):
    pdf = BasePDF()
    pdf.alias_nb_pages()
    pdf.add_page()
    
    pdf.set_font('Courier', 'B', 16)
    pdf.cell(0, 10, 'FORM 1099-MISC', 1, 1, 'C')
    pdf.ln(10)
    
    pdf.set_font('Courier', '', 10)
    pdf.cell(90, 20, 'PAYER: Tech Giants Ltd\nID: 99-8877665', 1)
    pdf.cell(90, 20, 'RECIPIENT: John Doe\nID: 123-45-6789', 1)
    pdf.ln(20)
    
    pdf.cell(90, 10, '1. Rents: $0.00', 1)
    pdf.cell(90, 10, '2. Royalties: $0.00', 1)
    pdf.ln(10)
    pdf.cell(90, 10, '3. Other Income: $5,000.00', 1)
    pdf.cell(90, 10, '4. Federal Tax: $1,200.00', 1)
    
    pdf.output(os.path.join(OUTPUT_DIR, filename), 'F')

def create_po(filename):
    pdf = BasePDF()
    pdf.alias_nb_pages()
    pdf.add_page()
    
    pdf.set_font('Arial', 'B', 24)
    pdf.cell(0, 20, 'PURCHASE ORDER', 0, 1, 'C')
    pdf.ln(10)
    
    pdf.set_font('Arial', '', 12)
    pdf.cell(0, 10, 'PO Number: PO-998877', 0, 1)
    pdf.cell(0, 10, 'Vendor: Office Supplies Co.', 0, 1)
    pdf.ln(10)
    
    pdf.set_fill_color(200, 220, 255)
    pdf.cell(100, 10, 'Item', 1, 0, 'C', 1)
    pdf.cell(40, 10, 'Qty', 1, 0, 'C', 1)
    pdf.cell(50, 10, 'Price', 1, 1, 'C', 1)
    
    pdf.cell(100, 10, 'Ergonomic Chairs', 1)
    pdf.cell(40, 10, '5', 1)
    pdf.cell(50, 10, '$2,500.00', 1)
    
    pdf.output(os.path.join(OUTPUT_DIR, filename), 'F')

# 1. Different Companies
create_invoice('invoice_globex.pdf', 'Globex Corporation', '123 Cypress Creek, Springfield', 'US-5550123', 'Hank Scorpio', '$45,000.00', [('Doomsday Device', 1, '$45,000.00')])
create_invoice('invoice_soylent.pdf', 'Soylent Corp', '456 Industrial Way, New York', 'US-9990001', 'Director', '$2,000.00', [('Nutritional Supplement', 500, '$2,000.00')])

# 2. Different Formats
create_tax_form('tax_form_1099.pdf')
create_po('purchase_order_supply.pdf')

# 3. Edge Cases
# Missing Tax ID
create_invoice('invoice_missing_taxid.pdf', 'Mystery LLC', 'Unknown Location', '', 'John Doe', '$500.00', [('Consulting', 1, '$500.00')])
# "Blurry" / Simple Layout (simulated by using very basic formatting)
pdf = BasePDF()
pdf.add_page()
pdf.set_font('Courier', '', 8)
pdf.cell(0, 5, 'invoice #12345', 0, 1)
pdf.cell(0, 5, 'date: 12/12/2025', 0, 1)
pdf.cell(0, 5, 'amt: $100.00', 0, 1)
pdf.output(os.path.join(OUTPUT_DIR, 'invoice_low_quality.pdf'), 'F')
