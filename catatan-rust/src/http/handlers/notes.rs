use laravel::model::create;
use laravel::prelude::*;

use crate::models::Note;

#[laravel::input(fills = Note)]
#[validate(anyone)]
pub struct StoreNote {
    #[validate(required, max_length(255))]
    title: String,
    #[validate(required)]
    body: String,
}

pub async fn index() -> laravel::Result<Json<Vec<Note>>> {
    let notes = Note::all().await?;
    Ok(Json(notes))
}

pub async fn show(note: Note) -> Json<Note> {
    Json(note)
}

pub async fn store(Valid(form): Valid<StoreNote>) -> laravel::Result<Json<Note>> {
    let note = create!(Note { ..form }).await?;
    Ok(Json(note))
}
