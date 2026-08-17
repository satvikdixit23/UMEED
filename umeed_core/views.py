from django.shortcuts import render, redirect
from django.contrib.auth import login,authenticate,logout
from django.contrib.auth.decorators import login_required
from .forms import SignUpForm


def signup_view(request):

    if request.method == "POST":
        form = SignUpForm(request.POST)

        if form.is_valid():
            user = form.save()
            login(request, user)

            return redirect("home")

    else:
        form = SignUpForm()

    return render(
        request,
        "umeed_core/signup.html",
        {"form": form}
    )

def login_view(request):
    if request.method == "POST":
        username = request.POST.get("username")
        password = request.POST.get("password")

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user is not None:
            login(request, user)
            return redirect("home")

        return render(
            request,
            "umeed_core/login.html",
            {"error": "Invalid username or password."}
        )

    return render(request, "umeed_core/login.html")

def logout_view(request):
    logout(request)
    return redirect("home")

@login_required
def profile_view(request):
    return render(
        request,
        "umeed_core/profile.html"
    )