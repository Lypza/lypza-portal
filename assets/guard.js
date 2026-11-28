/* Refuse to run inside another site's frame (clickjacking guard). */
if(window.top!==window.self){document.documentElement.className+=' framed';try{window.top.location=window.self.location.href;}catch(e){}}
