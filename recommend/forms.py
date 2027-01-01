from django import forms
from .models import Recommendation


class RecommendationForm(forms.ModelForm):
    request_text = forms.CharField(
        label="취향 또는 기분",
        max_length=300,
        widget=forms.Textarea(attrs={"rows": 4}),
        error_messages={
            "required": "기분이나 읽고 싶은 책을 입력해 주세요.",
            "max_length": "300자 이내로 적어 주세요.",
        },
    )

    class Meta:
        model = Recommendation
        fields = ["request_text", "use_tier_routing"]
        labels = {"use_tier_routing": "모델 자동 선택 요청 (준비 중)"}
