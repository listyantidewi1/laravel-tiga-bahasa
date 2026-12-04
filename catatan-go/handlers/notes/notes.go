package notes

import (
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type StoreNote struct {
	Title string `json:"title"`
	Body  string `json:"body"`
}

func (f *StoreNote) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(255)),
		rule.Field(&f.Body, rule.Required),
	)
}

func Index(r *web.Request) *web.Response {
	notes, err := model.Query[models.Note]().Get(r)
	if err != nil { return web.Fail(err) }
	return web.JSON(notes)
}

func Show(r *web.Request) *web.Response {
	note, err := model.FromRoute[models.Note](r, "note")
	if err != nil { return web.Fail(err) }
	return web.JSON(note)
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[StoreNote]()
	if err != nil { return web.Fail(err) }
	note := models.Note{Title: form.Title, Body: form.Body}
	if err := model.Create(r, &note); err != nil { return web.Fail(err) }
	return web.JSON(note)
}
