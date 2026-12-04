// Ultra-simple test version
function doPost(e) {
  try {
    // Just return success for now
    return ContentService.createTextOutput(JSON.stringify({ 
      ok: true, 
      test: "success",
      received: "data"
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ 
      ok: false, 
      error: err.toString() 
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ 
    ok: true, 
    status: "ready" 
  })).setMimeType(ContentService.MimeType.JSON);
}
