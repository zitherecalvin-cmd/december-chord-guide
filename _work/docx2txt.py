import sys, docx
for p in sys.argv[1:]:
    d = docx.Document(p)
    print("=====", p)
    for para in d.paragraphs:
        print(repr(para.text) if '\t' in para.text else para.text)
    for t in d.tables:
        print("[TABLE]")
