"""python3 tools/package.py <official electron win32-x64 zip> <app.asar> <output zip>
Make app.asar first with: npx @electron/asar pack app app.asar"""
import sys, zipfile
src, asar, out = sys.argv[1:]; N = 'Periodic Powder/'
with zipfile.ZipFile(src) as a, zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
    for i in a.infolist():
        if i.is_dir() or i.filename == 'resources/default_app.asar': continue
        z.writestr(N + ('Periodic Powder.exe' if i.filename == 'electron.exe' else i.filename), a.read(i))
    z.write(asar, N + 'resources/app.asar'); z.write('app/READ ME.txt', N + 'READ ME.txt')
print(zipfile.ZipFile(out).testzip() or 'zip ok')
