from mongoengine import Document, StringField

class Task(Document):
    title = StringField(required=True)
    description = StringField()
    domain = StringField()
    difficulty = StringField(default="Beginner")

    def __str__(self):
        return self.title