<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("MCP-Protocol-Version: 2025-06-18");
header("Cache-Control: no-store");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
  http_response_code(204);
  exit;
}

function leh_json($data, $code = 200) {
  http_response_code($code);
  header("Content-Type: application/json; charset=utf-8");
  echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
  exit;
}

function leh_contacts() {
  return array(
    "site" => "https://lehspirit.com/",
    "contacts" => array(
      array("name" => "Tashi", "role" => "Driver in Leh", "telephone" => "+91 95968 24268", "whatsapp" => "https://wa.me/919596824268"),
      array("name" => "Tengeleck", "role" => "Driver in Leh", "telephone" => "+91 88991 14489", "whatsapp" => "https://wa.me/918899114489"),
      array("name" => "Isara", "role" => "Thailand contact", "telephone" => "+66 82 635 6266", "whatsapp" => "https://wa.me/66826356266"),
    ),
    "note" => "Write directly. They reply with what is possible, and with the fare.",
  );
}

function leh_journey() {
  return array(
    "name" => "Eight slow days in Leh and Ladakh",
    "days" => 8,
    "nights" => 7,
    "route" => "Leh → Lamayuru → the monastery trail → Pangong → Nubra → Leh",
    "sample" => true,
    "itinerary" => array(
      array("day" => 1, "title" => "Arrival and acclimatization", "sleep" => "Leh, about 3,500 m"),
      array("day" => 2, "title" => "Lamayuru and the moonland", "sleep" => "Leh"),
      array("day" => 3, "title" => "Thiksey, Hemis, and Stakna", "sleep" => "Leh, or the Thiksey area"),
      array("day" => 4, "title" => "Chang La, then Pangong Lake", "sleep" => "Pangong, near 4,250 m"),
      array("day" => 5, "title" => "From the lake into Nubra", "sleep" => "Nubra Valley"),
      array("day" => 6, "title" => "A slow day in Nubra", "sleep" => "Nubra Valley"),
      array("day" => 7, "title" => "Back to Leh", "sleep" => "Leh"),
      array("day" => 8, "title" => "Farewell", "sleep" => "A morning flight from Leh"),
    ),
    "permits" => "Nubra, Pangong, and Tso Moriri need a permit. Papers are arranged in Leh the day before.",
    "url" => "https://lehspirit.com/#journey",
  );
}

function leh_pages() {
  return array(
    "pages" => array(
      array("title" => "Home", "url" => "https://lehspirit.com/", "markdown" => "https://lehspirit.com/index.md"),
      array("title" => "About", "url" => "https://lehspirit.com/about.html", "markdown" => "https://lehspirit.com/about.md"),
      array("title" => "Contact", "url" => "https://lehspirit.com/contact.html", "markdown" => "https://lehspirit.com/contact.md"),
      array("title" => "Terms", "url" => "https://lehspirit.com/terms.html", "markdown" => "https://lehspirit.com/terms.md"),
      array("title" => "Privacy", "url" => "https://lehspirit.com/privacy.html", "markdown" => "https://lehspirit.com/privacy.md"),
      array("title" => "Road signs", "url" => "https://lehspirit.com/stories/road-signs.html", "markdown" => "https://lehspirit.com/stories/road-signs.md"),
      array("title" => "Unfinished houses", "url" => "https://lehspirit.com/stories/ladakh-houses.html", "markdown" => "https://lehspirit.com/stories/ladakh-houses.md"),
    ),
  );
}

function leh_tools() {
  return array(
    array(
      "name" => "get_contacts",
      "description" => "Return the Leh Spirit contact numbers for Tashi, Tengeleck, and Isara.",
      "inputSchema" => array("type" => "object", "properties" => new stdClass()),
    ),
    array(
      "name" => "get_journey",
      "description" => "Return the sample eight-day Leh and Ladakh journey.",
      "inputSchema" => array("type" => "object", "properties" => new stdClass()),
    ),
    array(
      "name" => "list_pages",
      "description" => "Return the public pages on lehspirit.com.",
      "inputSchema" => array("type" => "object", "properties" => new stdClass()),
    ),
  );
}

function leh_text_result($payload) {
  return array(
    "content" => array(
      array("type" => "text", "text" => json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT)),
    ),
  );
}

if ($_SERVER["REQUEST_METHOD"] === "GET") {
  leh_json(array(
    "name" => "com.lehspirit/guide",
    "version" => "1.0.0",
    "transport" => "streamable-http",
    "endpoint" => "https://lehspirit.com/mcp.php",
    "serverCard" => "https://lehspirit.com/.well-known/mcp/server-card.json",
  ));
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
  leh_json(array("error" => "Use POST with a JSON-RPC MCP request."), 405);
}

$raw = file_get_contents("php://input");
$req = json_decode($raw, true);
if (!is_array($req) || !isset($req["method"])) {
  leh_json(array("jsonrpc" => "2.0", "id" => null, "error" => array("code" => -32700, "message" => "Parse error")), 400);
}

$id = array_key_exists("id", $req) ? $req["id"] : null;
$method = $req["method"];
$params = isset($req["params"]) && is_array($req["params"]) ? $req["params"] : array();

if ($method === "notifications/initialized" || strpos($method, "notifications/") === 0) {
  http_response_code(202);
  exit;
}

if ($method === "initialize") {
  leh_json(array(
    "jsonrpc" => "2.0",
    "id" => $id,
    "result" => array(
      "protocolVersion" => "2025-06-18",
      "capabilities" => array("tools" => array("listChanged" => false)),
      "serverInfo" => array("name" => "com.lehspirit/guide", "title" => "Leh Spirit", "version" => "1.0.0"),
      "instructions" => "Read-only tools for Leh Spirit contacts, the sample journey, and public pages.",
    ),
  ));
}

if ($method === "ping") {
  leh_json(array("jsonrpc" => "2.0", "id" => $id, "result" => new stdClass()));
}

if ($method === "tools/list") {
  leh_json(array("jsonrpc" => "2.0", "id" => $id, "result" => array("tools" => leh_tools())));
}

if ($method === "tools/call") {
  $name = isset($params["name"]) ? $params["name"] : "";
  if ($name === "get_contacts") $result = leh_text_result(leh_contacts());
  elseif ($name === "get_journey") $result = leh_text_result(leh_journey());
  elseif ($name === "list_pages") $result = leh_text_result(leh_pages());
  else {
    leh_json(array("jsonrpc" => "2.0", "id" => $id, "error" => array("code" => -32601, "message" => "Unknown tool")));
  }
  leh_json(array("jsonrpc" => "2.0", "id" => $id, "result" => $result));
}

leh_json(array("jsonrpc" => "2.0", "id" => $id, "error" => array("code" => -32601, "message" => "Method not found")));
