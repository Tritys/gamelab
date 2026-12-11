import {solve} from './levels.js';
self.onmessage=({data})=>{try{self.postMessage(solve(data,100000))}catch{self.postMessage(null)}};
