use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::notes;

pub fn routes(route: &mut Router) {
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));

    route.get("/notes", notes::index);
    route.get("/notes/{note}", notes::show);
    route.post("/notes", notes::store);

    route.fallback(async || laravel::abort(404));
}
