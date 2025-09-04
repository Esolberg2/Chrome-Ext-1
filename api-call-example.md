fetch("https://www.zillow.com/zg-graph?operationName=SaveCustomRegion", {
"headers": {
"accept": "_/_",
"accept-language": "en-US,en;q=0.9",
"content-type": "application/json",
"priority": "u=1, i",
"sec-ch-ua": "\"Not;A=Brand\";v=\"99\", \"Google Chrome\";v=\"139\", \"Chromium\";v=\"139\"",
"sec-ch-ua-mobile": "?0",
"sec-ch-ua-platform": "\"macOS\"",
"sec-fetch-dest": "empty",
"sec-fetch-mode": "cors",
"sec-fetch-site": "same-origin",
"x-caller-id": "search-page-map"
},
"referrer": "https://www.zillow.com/homes/for_sale/?searchQueryState=%7B%22isMapVisible%22%3Atrue%2C%22mapBounds%22%3A%7B%22west%22%3A-71.76058396522374%2C%22east%22%3A-69.92037400428624%2C%22south%22%3A42.426575006426575%2C%22north%22%3A42.961524367515786%7D%2C%22filterState%22%3A%7B%22sort%22%3A%7B%22value%22%3A%22globalrelevanceex%22%7D%7D%2C%22isListVisible%22%3Atrue%2C%22mapZoom%22%3A9%7D",
"body": "{\"operationName\":\"SaveCustomRegion\",\"variables\":{\"customRegionToSave\":{\"convertToWkt\":true,\"polygon\":\"42.80454617368609,-70.61800584022374|42.80454617368609,-70.7031498831925|42.80454617368609,-70.8130131644425|42.80454617368609,-70.906396953505|42.80454617368609,-70.994287578505|42.798500574761256,-71.0656987113175|42.792454385103156,-71.13436326209874|42.774312271825664,-71.20577439491124|42.750114517776474,-71.26619919959874|42.70976392692004,-71.323877422255|42.65726891786603,-71.33211716834874|42.60675112033969,-71.31289109413|42.576420760921216,-71.25521287147374|42.56023853432674,-71.18105515663|42.53595732337172,-71.10689744178624|42.5136912497702,-71.0327397269425|42.49951779840884,-70.96407517616124|42.49141724056073,-70.89266404334874|42.49141724056073,-70.8130131644425|42.49141724056073,-70.72237595741124|42.503567683850285,-70.65371140663|42.533933462794245,-70.58779343788|42.56833017237842,-70.5273686331925|42.80454617368609,-70.61800584022374\"}},\"query\":\"mutation SaveCustomRegion($customRegionToSave: SaveCustomRegionInput!) {\\n saveCustomRegion(customRegionToSave: $customRegionToSave) {\\n polygon\\n customRegionId\\n }\\n}\\n\"}",
"method": "POST",
"mode": "cors",
"credentials": "include"
});
