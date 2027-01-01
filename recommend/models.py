from django.db import models


class Recommendation(models.Model):
    user = models.ForeignKey("auth.User", null=True, on_delete=models.CASCADE)
    request_text = models.TextField(max_length=300)
    use_tier_routing = models.BooleanField(default=False)
    route = models.CharField(max_length=50, blank=True)
    content = models.TextField(blank=True)
    model_used = models.CharField(max_length=50, blank=True)
    image = models.ImageField(upload_to="images/", blank=True)
    score = models.IntegerField(null=True, blank=True)
    reason = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class Shelf(models.Model):
    user = models.OneToOneField("auth.User", on_delete=models.CASCADE)
    samples = models.JSONField(default=list)
    books = models.JSONField(default=list)
    revision = models.PositiveIntegerField(default=0)
