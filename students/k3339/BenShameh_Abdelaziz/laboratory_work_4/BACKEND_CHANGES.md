# Правки backend из ЛР3 для работы клиента

1. Установить пакет и добавить в `requirements.txt` строку `django-cors-headers`:

```bash
pip install django-cors-headers
```

2. `hotel_project/settings.py`

В `INSTALLED_APPS` добавить `"corsheaders"`, в начало `MIDDLEWARE` — `"corsheaders.middleware.CorsMiddleware"`, в конец файла:

```python
CORS_ALLOWED_ORIGINS = os.environ.get(
    "CORS_ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
).split(",")
```

Блок `DJOSER` заменить на:

```python
DJOSER = {
    "USER_CREATE_PASSWORD_RETYPE": False,
    "SET_PASSWORD_RETYPE": False,
    "SERIALIZERS": {
        "current_user": "hotel_app.serializers.CurrentUserSerializer",
    },
}
```

3. `hotel_app/serializers.py`

В начало, к остальным импортам:

```python
from djoser.serializers import UserSerializer as DjoserUserSerializer
```

В конец файла:

```python
class CurrentUserSerializer(DjoserUserSerializer):
    class Meta(DjoserUserSerializer.Meta):
        read_only_fields = ("id",)
```

4. `hotel_app/views.py`, класс `StayViewSet`: перед `get_serializer_class` добавить метод

```python
    def get_queryset(self):
        qs = super().get_queryset()
        if self.request.query_params.get("active") == "1":
            qs = qs.filter(check_out__isnull=True)
        return qs
```

После правок перезапустить сервер.
