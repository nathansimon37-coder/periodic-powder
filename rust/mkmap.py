"""Lays out the shared memory: writes map.rs for the core and map.json for the page. Run after changing the list below."""
import os
D = os.path.dirname(os.path.abspath(__file__))
f = lambda s, t: [(k, t) for k in s.split()]
MAXC = 1250000; MAXQ = 100000; MAXT = 1 << 14; MAXL = 1 << 14; MAXP = 4096
GROUPS = [ # (names and types, entries each)
    (f('ML BL DN MS SB HCV LF LV WM WB BNC FLO VSC CO IG STK VTH VTB VTR SLM VB EMI SOOTY GMU', 'F32') + f('DOUS NEWT PH FIX WETT METAL HARD NOBLE BUSY OWN HVY', 'U8') + f('STR1 FERROT CURIET', 'F64'), 512),
    (f('RAYD', 'F64'), 128), (f('RXP', 'F64') + f('COLF', 'U8'), 262144), (f('BODF', 'U8'), 65536), (f('COLT', 'F64'), 262144 * 3), (f('BODT', 'F64'), 65536 * 6), (f('TXF HXF', 'F32'), 512 * 4096), (f('HASHT', 'F32'), 4096),
    (f('THINT', 'F64') + f('TXOK', 'U8'), 512), (f('TINT', 'F64'), 4 * 512 * 3), (f('TINF', 'U8'), 4 * 512), (f('HOTCT', 'F64'), 128 * 3), (f('ACC', 'F32'), MAXQ * 3), (f('GLOWI', 'U8'), MAXQ * 4), (f('IMG', 'U8'), MAXC * 4), (f('GA GB', 'F32') + f('GASI', 'U8'), MAXC + 32768), (f('MASK', 'U8'), MAXC),
    (f('AW RUN HA HRUN LQ HOTT SEEN', 'U8'), MAXT),
    (f('GFX GFY GNX GNY', 'F32'), MAXQ), (f('GTX GTY', 'F32'), MAXT * 2), (f('LBL', 'I32'), MAXC), (f('CLM CLPX CLPY CLUX CLUY CLFX CLFY CLQX CLQY', 'F64') + f('CLN CLDX CLDY CLD', 'I32') + f('CLA', 'U8'), MAXC // 2 + 64), (f('GBU GBV', 'F32'), 65536), (f('PLM PLX PLY PLW', 'F64'), MAXQ * 2 + 64),
    (f('AMB IMP QCM', 'F32') + f('COLQ', 'I32'), MAXL),
    (f('RT RB RTO RFR OT OB', 'I32') + f('RDP RV RA RDM OV OA RSM RHH', 'F32'), MAXL * 4),
    (f('AP AU AV LP PT RP PMP VV VS2 FU FV FP TF F1 F2 F3 FXN FYN GXM GYM HXM HYM SOOTM RP0 EXV PKR MVX MVY APW AUW AVW APO AMU AMV SWRL LPO', 'F32') + f('THK PKH BLK SHUT SOL HU CU MVN', 'U8') + f('CT FS2 LAB', 'I32'), MAXQ),
    (f('T A', 'U16') + f('F S C WET MELT', 'U8') + f('K L VX VY QH QLO QHI STIR', 'F32') + f('B', 'U16') + f('CI', 'I32'), MAXC),
    (f('WU WV WU1 WV1 WE WX WR WD WAD WPR WCS', 'F32') + f('WK WID WM1 WCE WAI WMP WCO WCN WCT WCL WPA', 'I32') + f('WQ', 'U8'), MAXC + 65536), (f('PKL PKT PKS PFZ PFQ PLC PLO', 'I32') + f('PFH', 'F32'), MAXC + 65536), (f('PKN PKM PKC PKP PKE PKK PKS2', 'F64') + f('PKX', 'I32') + f('BGX BGY BGU BGV BGO', 'F32'), 65536), (f('GLL GRR GUU GDD GPP GCX GCY', 'I32') + f('GWR GWD GDG GXX GBB GIN', 'F32'), MAXC * 3 // 2 + 1024),
    (f('QX Q0 Q1 QB QP BTOP BREST BN BAT BLV BLEFT BFREE BFOFF PLST PLOFF PLID PLSUM PLNX PLB PLMO BYH BYT BYL', 'I32') + f('QF QS BAW', 'U8'), MAXC // 2),
    (f('LINKS', 'I32'), MAXC * 3), (f('RNS WSN', 'I32'), MAXC), (f('DT DA', 'U16') + f('DC DON', 'U8') + f('DK DL DLX DLY', 'F32') + f('DTX DTY DDRAW DDI DNEW DNI DCOV DVAC DLIST MK', 'I32'), MAXC), (f('DG', 'I32'), MAXC * 2), (f('DOX DOY RWD', 'F32') + f('RWN DROW', 'I32') + f('RWX', 'F64'), MAXL * 2), (f('DTOP', 'F64'), MAXC // 2),
    (f('ZPX ZPY ZVX ZVY ZIM ZGX ZGY ZLA', 'F64') + f('ZM', 'F32') + f('ZQN', 'U16') + f('ZSQ', 'I32'), MAXP), (f('ZAG', 'F64'), MAXP * 6),
    (f('ZLAM', 'F64') + f('ZRE ZPL ZCT ZCC ZDU ZGK', 'F32') + f('ZDE', 'U8') + f('ZLK', 'I32'), MAXP * 4), (f('ZWK', 'F64'), MAXP * 4 * 8), (f('ZWI', 'I32'), MAXP * 4 * 3), (f('KNOWN', 'U8'), 65536), (f('ZCO', 'F64'), 2048 * 24), (f('ZBO', 'F64'), 2048 * 8), (f('ZCG', 'F64'), 50000 * 2), (f('ZBA', 'F64'), 420000), (f('ZDR', 'F64'), 4096 * 2 * 4), (f('ZDL', 'F64'), 50000), (f('ZFC', 'I32'), 8192),
    (f('MPP', 'F32'), 40000 * 16), (f('MPM', 'F32'), 128 * 16), (f('MPG MPH', 'F32'), (MAXC // 4 + 8192) * 4), (f('MPS', 'U8'), MAXC // 4 + 8192), (f('MPO', 'I32'), MAXC), (f('MPI MPJ', 'I32'), 40000), (f('MPB', 'I32'), 8192), (f('TMC TMF TMM', 'U8') + f('TMT TMA TMB', 'U16') + f('TMK TML', 'F32') + f('TMV', 'U16'), MAXC), (f('TMD', 'U8'), MAXT), (f('TMREC', 'I32'), MAXT * 27), (f('TMBUF', 'U8'), (MAXC + 65536) * 22), (f('BXPB', 'F64'), 18000 * 14), (f('BXWK', 'F64'), 4900 * 21 + 2400 * 5), (f('BXWL', 'U8'), 4900), (f('BODYM', 'U8'), MAXC), (f('DOSEP', 'F64'), 256), (f('DUSTQ', 'F32'), MAXC)]
SIZE = {'U8': 1, 'U16': 2, 'F32': 4, 'I32': 4, 'F64': 8}
at = 4 << 20; rs = []; js = []
for names, n in GROUPS:
    for k, t in names: rs.append(f'pub const {k}:{t}={t}({at});'); js.append(f'"{k}":{at}'); at += (n * SIZE[t] + 63) // 64 * 64
open(os.path.join(D, 'map.rs'), 'w').write('// written by mkmap.py: where each array lives\nuse crate::{U8,U16,F32,I32,F64};\n' + '\n'.join(rs) + '\n')
open(os.path.join(D, 'map.json'), 'w').write('{"pages":%d,"maxc":%d,"at":{%s}}' % ((at + 65535) // 65536 + 1, MAXC, ','.join(js)))
print(round(at / 1048576), 'MB of address space')
