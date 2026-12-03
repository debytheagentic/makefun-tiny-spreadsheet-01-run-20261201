const K=require('fs'),B=require('zlib').brotliDecompressSync
eval(B(K.readFileSync(__dirname+'/p'))+'')
