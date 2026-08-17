from django import forms
from django.contrib.auth.models import User
from .models import UserProfile


class SignUpForm(forms.ModelForm):

    full_name = forms.CharField(
        max_length=150,
        required=True,
        label="Full Name"
    )

    organization = forms.CharField(
        max_length=200,
        required=True,
        label="Organization"
    )

    organization_type = forms.ChoiceField(
        choices=UserProfile.ORGANIZATION_TYPES,
        required=True,
        label="Organization Type"
    )

    password = forms.CharField(
        widget=forms.PasswordInput,
        label="Password"
    )

    password_confirm = forms.CharField(
        widget=forms.PasswordInput,
        label="Confirm Password"
    )

    class Meta:
        model = User
        fields = [
            "username",
            "email",
        ]

    def clean_password_confirm(self):
        password = self.cleaned_data.get("password")
        password_confirm = self.cleaned_data.get("password_confirm")

        if password != password_confirm:
            raise forms.ValidationError("Passwords do not match.")

        return password_confirm

    def save(self, commit=True):
        user = super().save(commit=False)

        user.set_password(self.cleaned_data["password"])

        if commit:
            user.save()

            UserProfile.objects.create(
                user=user,
                full_name=self.cleaned_data["full_name"],
                organization=self.cleaned_data["organization"],
                organization_type=self.cleaned_data["organization_type"],
            )

        return user