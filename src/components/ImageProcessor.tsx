import React, { useRef, useCallback, forwardRef, useImperativeHandle } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';

export interface ProcessResult {
  grid: number[][];
  numberColors: Record<number, string>;
}

export interface ImageProcessorRef {
  processImage: (
    imageBase64: string,
    gridSize: number,
    colorCount: number,
  ) => Promise<ProcessResult>;
}

const HTML_SOURCE = `
<!DOCTYPE html>
<html>
<head><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body>
<canvas id="c" style="display:none"></canvas>
<script>
function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(function(v) { return v.toString(16).padStart(2, '0'); }).join('');
}

function colorDistance(a, b) {
  var dr = a[0] - b[0], dg = a[1] - b[1], db = a[2] - b[2];
  return dr * dr * 2 + dg * dg * 4 + db * db * 3;
}

function medianCut(pixels, numColors) {
  if (pixels.length === 0) return [];
  var buckets = [pixels.slice()];

  while (buckets.length < numColors) {
    var maxRange = -1, maxIdx = 0;
    for (var i = 0; i < buckets.length; i++) {
      var b = buckets[i];
      if (b.length < 2) continue;
      var minR=255,maxR=0,minG=255,maxG=0,minB=255,maxB=0;
      for (var j = 0; j < b.length; j++) {
        var p = b[j];
        if(p[0]<minR)minR=p[0]; if(p[0]>maxR)maxR=p[0];
        if(p[1]<minG)minG=p[1]; if(p[1]>maxG)maxG=p[1];
        if(p[2]<minB)minB=p[2]; if(p[2]>maxB)maxB=p[2];
      }
      var range = Math.max((maxR-minR)*2, (maxG-minG)*4, (maxB-minB)*3);
      if (range > maxRange) { maxRange = range; maxIdx = i; }
    }
    if (maxRange <= 0) break;

    var bucket = buckets[maxIdx];
    var mnR=255,mxR=0,mnG=255,mxG=0,mnB=255,mxB=0;
    for (var k = 0; k < bucket.length; k++) {
      var px = bucket[k];
      if(px[0]<mnR)mnR=px[0]; if(px[0]>mxR)mxR=px[0];
      if(px[1]<mnG)mnG=px[1]; if(px[1]>mxG)mxG=px[1];
      if(px[2]<mnB)mnB=px[2]; if(px[2]>mxB)mxB=px[2];
    }
    var ranges = [
      {ch:0, range:(mxR-mnR)*2},
      {ch:1, range:(mxG-mnG)*4},
      {ch:2, range:(mxB-mnB)*3}
    ];
    ranges.sort(function(a,b){return b.range-a.range;});
    var splitCh = ranges[0].ch;

    bucket.sort(function(a,b){return a[splitCh]-b[splitCh];});
    var mid = Math.floor(bucket.length / 2);
    buckets.splice(maxIdx, 1, bucket.slice(0, mid), bucket.slice(mid));
  }

  return buckets.map(function(b) {
    if (b.length === 0) return [128,128,128];
    var rS=0,gS=0,bS=0;
    for (var i=0;i<b.length;i++){rS+=b[i][0];gS+=b[i][1];bS+=b[i][2];}
    return [Math.round(rS/b.length),Math.round(gS/b.length),Math.round(bS/b.length)];
  });
}

function processImage(base64, gridSize, colorCount) {
  return new Promise(function(resolve, reject) {
    var img = new Image();
    img.onload = function() {
      var canvas = document.getElementById('c');
      canvas.width = gridSize;
      canvas.height = gridSize;
      var ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, gridSize, gridSize);

      var imageData = ctx.getImageData(0, 0, gridSize, gridSize);
      var data = imageData.data;

      var pixelPositions = [];
      var bgMask = [];
      for (var r = 0; r < gridSize; r++) {
        bgMask[r] = [];
        for (var c = 0; c < gridSize; c++) {
          var idx = (r * gridSize + c) * 4;
          var rv=data[idx], gv=data[idx+1], bv=data[idx+2], av=data[idx+3];
          if (av < 128 || (rv > 240 && gv > 240 && bv > 240)) {
            bgMask[r][c] = true;
          } else {
            bgMask[r][c] = false;
            pixelPositions.push({r:r, c:c, rv:rv, gv:gv, bv:bv});
          }
        }
      }

      if (pixelPositions.length === 0) {
        var emptyGrid = [];
        for (var i=0;i<gridSize;i++){emptyGrid[i]=[];for(var j=0;j<gridSize;j++)emptyGrid[i][j]=0;}
        resolve({grid:emptyGrid, numberColors:{}});
        return;
      }

      var pixelColors = pixelPositions.map(function(p){return [p.rv,p.gv,p.bv];});
      var palette = medianCut(pixelColors, colorCount);

      var numberColors = {};
      for (var pi=0;pi<palette.length;pi++) {
        numberColors[pi+1] = rgbToHex(palette[pi][0], palette[pi][1], palette[pi][2]);
      }

      var grid = [];
      for (var row=0;row<gridSize;row++) {
        grid[row] = [];
        for (var col=0;col<gridSize;col++) {
          if (bgMask[row][col]) { grid[row][col]=0; continue; }
          var ix = (row*gridSize+col)*4;
          var rr=data[ix],gg=data[ix+1],bb=data[ix+2];
          var minDist=Infinity, nearest=1;
          for (var pi2=0;pi2<palette.length;pi2++) {
            var d = colorDistance([rr,gg,bb], palette[pi2]);
            if (d<minDist){minDist=d;nearest=pi2+1;}
          }
          grid[row][col] = nearest;
        }
      }
      resolve({grid:grid, numberColors:numberColors});
    };
    img.onerror = function(){reject(new Error('Image load failed'));};
    img.src = base64;
  });
}

function handleMsg(event) {
  try {
    var msg = JSON.parse(event.data);
    if (msg.type === 'process') {
      processImage(msg.imageBase64, msg.gridSize, msg.colorCount).then(function(result) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type:'result', requestId:msg.requestId,
          grid:result.grid, numberColors:result.numberColors
        }));
      }).catch(function(e) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type:'error', requestId:msg.requestId, error:e.message
        }));
      });
    }
  } catch(e) {}
}
window.addEventListener('message', handleMsg);
document.addEventListener('message', handleMsg);
window.ReactNativeWebView.postMessage(JSON.stringify({type:'ready'}));
</script>
</body>
</html>
`;

const ImageProcessor = forwardRef<ImageProcessorRef>((_, ref) => {
  const webViewRef = useRef<WebView>(null);
  const pendingRef = useRef<Map<string, {
    resolve: (r: ProcessResult) => void;
    reject: (e: Error) => void;
  }>>(new Map());
  const readyRef = useRef(false);
  const queueRef = useRef<string[]>([]);

  const onMessage = useCallback((event: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'ready') {
        readyRef.current = true;
        for (const js of queueRef.current) {
          webViewRef.current?.injectJavaScript(js);
        }
        queueRef.current = [];
        return;
      }
      if (msg.type === 'result') {
        const p = pendingRef.current.get(msg.requestId);
        if (p) {
          p.resolve({ grid: msg.grid, numberColors: msg.numberColors });
          pendingRef.current.delete(msg.requestId);
        }
        return;
      }
      if (msg.type === 'error') {
        const p = pendingRef.current.get(msg.requestId);
        if (p) {
          p.reject(new Error(msg.error));
          pendingRef.current.delete(msg.requestId);
        }
      }
    } catch {}
  }, []);

  useImperativeHandle(ref, () => ({
    processImage: (imageBase64, gridSize, colorCount) => {
      return new Promise<ProcessResult>((resolve, reject) => {
        const requestId = `r_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        pendingRef.current.set(requestId, { resolve, reject });

        const payload = JSON.stringify({
          type: 'process', requestId, imageBase64, gridSize, colorCount,
        });
        const js = `window.postMessage(${JSON.stringify(payload)}, '*'); true;`;

        if (readyRef.current) {
          webViewRef.current?.injectJavaScript(js);
        } else {
          queueRef.current.push(js);
        }

        setTimeout(() => {
          if (pendingRef.current.has(requestId)) {
            pendingRef.current.delete(requestId);
            reject(new Error('Processing timeout'));
          }
        }, 30000);
      });
    },
  }));

  return (
    <View style={styles.hidden}>
      <WebView
        ref={webViewRef}
        source={{ html: HTML_SOURCE }}
        onMessage={onMessage}
        originWhitelist={['*']}
        javaScriptEnabled
        style={styles.webview}
      />
    </View>
  );
});

ImageProcessor.displayName = 'ImageProcessor';
export default ImageProcessor;

const styles = StyleSheet.create({
  hidden: {
    width: 0,
    height: 0,
    overflow: 'hidden',
    position: 'absolute',
  },
  webview: {
    width: 1,
    height: 1,
    opacity: 0,
  },
});
