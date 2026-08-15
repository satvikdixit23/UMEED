/* =========================================================
   UMEED - DISASTER MANAGEMENT SYSTEM
   Rescue ID Generator
   Django + SQLite Version
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       GET HTML ELEMENTS
       ===================================================== */

    const form = document.getElementById("rescueForm");

    const fullName = document.getElementById("fullName");
    const age = document.getElementById("age");
    const gender = document.getElementById("gender");
    const phone = document.getElementById("phone");
    const email = document.getElementById("email");
    const bloodGroup = document.getElementById("bloodGroup");

    const disaster = document.getElementById("disaster");
    const state = document.getElementById("state");
    const district = document.getElementById("district");
    const city = document.getElementById("city");

    const priority = document.getElementById("priority");
    const status = document.getElementById("status");
    const medical = document.getElementById("medical");

    const family = document.getElementById("family");
    const emergencyContact =
        document.getElementById("emergencyContact");

    const resultEmpty =
        document.getElementById("resultEmpty");

    const resultCard =
        document.getElementById("resultCard");

    const resultId =
        document.getElementById("resultId");

    const priorityBadge =
        document.getElementById("priorityBadge");

    const resultDetails =
        document.getElementById("resultDetails");

    const copyBtn =
        document.getElementById("copyBtn");

    const printBtn =
        document.getElementById("printBtn");

    const downloadBtn =
        document.getElementById("downloadBtn");

    const resetBtn =
        document.getElementById("resetBtn");

    const searchId =
        document.getElementById("searchId");

    const searchBtn =
        document.getElementById("searchBtn");

    const searchMessage =
        document.getElementById("searchMessage");

    const toast =
        document.getElementById("toast");

    const themeToggle =
        document.getElementById("themeToggle");

    const currentDate =
        document.getElementById("currentDate");

    const liveClock =
        document.getElementById("liveClock");


    /* =====================================================
       DJANGO API URL
       ===================================================== */

    const BACKEND_URL = "/api/generate-id/";


    /* =====================================================
       INDIA STATE / DISTRICT / CITY DATA
       ===================================================== */

    const locationData = {

        "Andaman and Nicobar Islands": {
            "South Andaman": ["Port Blair"],
            "North and Middle Andaman": [
                "Mayabunder",
                "Diglipur"
            ],
            "Nicobar": ["Car Nicobar"]
        },

        "Andhra Pradesh": {
            "Anantapur": ["Anantapur"],
            "Chittoor": [
                "Chittoor",
                "Tirupati"
            ],
            "East Godavari": [
                "Rajahmundry",
                "Kakinada"
            ],
            "Guntur": ["Guntur"],
            "Krishna": ["Vijayawada"],
            "Kurnool": ["Kurnool"],
            "Nellore": ["Nellore"],
            "Prakasam": ["Ongole"],
            "Srikakulam": ["Srikakulam"],
            "Visakhapatnam": ["Visakhapatnam"],
            "Vizianagaram": ["Vizianagaram"],
            "West Godavari": ["Eluru"],
            "YSR Kadapa": ["Kadapa"]
        },

        "Arunachal Pradesh": {
            "Tawang": ["Tawang"],
            "Papum Pare": ["Itanagar"],
            "West Kameng": ["Bomdila"],
            "East Kameng": ["Seppa"],
            "Lower Subansiri": ["Ziro"],
            "Dibang Valley": ["Anini"],
            "Lohit": ["Tezu"],
            "West Siang": ["Aalo"]
        },

        "Assam": {
            "Kamrup Metropolitan": ["Guwahati"],
            "Dibrugarh": ["Dibrugarh"],
            "Jorhat": ["Jorhat"],
            "Cachar": ["Silchar"],
            "Nagaon": ["Nagaon"],
            "Sonitpur": ["Tezpur"],
            "Tinsukia": ["Tinsukia"],
            "Barpeta": ["Barpeta"],
            "Dhemaji": ["Dhemaji"]
        },

        "Bihar": {
            "Patna": ["Patna"],
            "Gaya": ["Gaya"],
            "Bhagalpur": ["Bhagalpur"],
            "Muzaffarpur": ["Muzaffarpur"],
            "Nalanda": ["Bihar Sharif"],
            "Darbhanga": ["Darbhanga"],
            "Purnia": ["Purnia"],
            "Vaishali": ["Hajipur"]
        },

        "Chandigarh": {
            "Chandigarh": ["Chandigarh"]
        },

        "Chhattisgarh": {
            "Raipur": ["Raipur"],
            "Bilaspur": ["Bilaspur"],
            "Durg": [
                "Durg",
                "Bhilai"
            ],
            "Korba": ["Korba"],
            "Bastar": ["Jagdalpur"],
            "Rajnandgaon": ["Rajnandgaon"],
            "Surguja": ["Ambikapur"]
        },

        "Dadra and Nagar Haveli and Daman and Diu": {
            "Dadra and Nagar Haveli": ["Silvassa"],
            "Daman": ["Daman"],
            "Diu": ["Diu"]
        },

        "Delhi": {
            "Central Delhi": ["New Delhi"],
            "East Delhi": ["Gandhi Nagar"],
            "North Delhi": ["Civil Lines"],
            "South Delhi": ["Saket"],
            "West Delhi": ["Rajouri Garden"],
            "New Delhi": ["New Delhi"]
        },

        "Goa": {
            "North Goa": [
                "Panaji",
                "Mapusa"
            ],
            "South Goa": [
                "Margao",
                "Vasco da Gama"
            ]
        },

        "Gujarat": {
            "Ahmedabad": ["Ahmedabad"],
            "Surat": ["Surat"],
            "Vadodara": ["Vadodara"],
            "Rajkot": ["Rajkot"],
            "Bhavnagar": ["Bhavnagar"],
            "Jamnagar": ["Jamnagar"],
            "Junagadh": ["Junagadh"],
            "Gandhinagar": ["Gandhinagar"],
            "Kutch": ["Bhuj"],
            "Anand": ["Anand"]
        },

        "Haryana": {
            "Gurugram": ["Gurugram"],
            "Faridabad": ["Faridabad"],
            "Hisar": ["Hisar"],
            "Panipat": ["Panipat"],
            "Ambala": ["Ambala"],
            "Karnal": ["Karnal"],
            "Rohtak": ["Rohtak"],
            "Sonipat": ["Sonipat"]
        },

        "Himachal Pradesh": {
            "Kangra": [
                "Dharamshala",
                "Kangra"
            ],
            "Kullu": [
                "Kullu",
                "Manali"
            ],
            "Mandi": ["Mandi"],
            "Shimla": ["Shimla"],
            "Solan": ["Solan"],
            "Chamba": ["Chamba"],
            "Hamirpur": ["Hamirpur"],
            "Sirmaur": ["Nahan"],
            "Una": ["Una"],
            "Bilaspur": ["Bilaspur"],
            "Kinnaur": ["Reckong Peo"],
            "Lahaul and Spiti": ["Keylong"]
        },

        "Jammu and Kashmir": {
            "Jammu": ["Jammu"],
            "Srinagar": ["Srinagar"],
            "Anantnag": ["Anantnag"],
            "Baramulla": ["Baramulla"],
            "Kathua": ["Kathua"],
            "Kupwara": ["Kupwara"],
            "Pulwama": ["Pulwama"],
            "Rajouri": ["Rajouri"],
            "Udhampur": ["Udhampur"],
            "Doda": ["Doda"]
        },

        "Jharkhand": {
            "Ranchi": ["Ranchi"],
            "East Singhbhum": ["Jamshedpur"],
            "Dhanbad": ["Dhanbad"],
            "Bokaro": ["Bokaro"],
            "Hazaribagh": ["Hazaribagh"],
            "Deoghar": ["Deoghar"],
            "Giridih": ["Giridih"]
        },

        "Karnataka": {
            "Belagavi": ["Belagavi"],
            "Bengaluru Urban": ["Bengaluru"],
            "Dakshina Kannada": ["Mangaluru"],
            "Dharwad": [
                "Dharwad",
                "Hubballi"
            ],
            "Mysuru": ["Mysuru"],
            "Shivamogga": ["Shivamogga"],
            "Tumakuru": ["Tumakuru"],
            "Ballari": ["Ballari"],
            "Kalaburagi": ["Kalaburagi"],
            "Udupi": ["Udupi"]
        },

        "Kerala": {
            "Thiruvananthapuram": ["Thiruvananthapuram"],
            "Kollam": ["Kollam"],
            "Pathanamthitta": ["Pathanamthitta"],
            "Alappuzha": ["Alappuzha"],
            "Kottayam": ["Kottayam"],
            "Idukki": ["Thodupuzha"],
            "Ernakulam": ["Kochi"],
            "Thrissur": ["Thrissur"],
            "Palakkad": ["Palakkad"],
            "Malappuram": ["Malappuram"],
            "Kozhikode": ["Kozhikode"],
            "Wayanad": ["Kalpetta"],
            "Kannur": ["Kannur"],
            "Kasaragod": ["Kasaragod"]
        },

        "Ladakh": {
            "Leh": ["Leh"],
            "Kargil": ["Kargil"]
        },

        "Lakshadweep": {
            "Lakshadweep": ["Kavaratti"]
        },

        "Madhya Pradesh": {
            "Bhopal": ["Bhopal"],
            "Indore": ["Indore"],
            "Jabalpur": ["Jabalpur"],
            "Gwalior": ["Gwalior"],
            "Ujjain": ["Ujjain"],
            "Sagar": ["Sagar"],
            "Rewa": ["Rewa"],
            "Satna": ["Satna"],
            "Dewas": ["Dewas"],
            "Ratlam": ["Ratlam"]
        },

        "Maharashtra": {
            "Mumbai City": ["Mumbai"],
            "Mumbai Suburban": ["Mumbai"],
            "Pune": ["Pune"],
            "Nagpur": ["Nagpur"],
            "Nashik": ["Nashik"],
            "Thane": ["Thane"],
            "Aurangabad": ["Aurangabad"],
            "Kolhapur": ["Kolhapur"],
            "Solapur": ["Solapur"],
            "Amravati": ["Amravati"],
            "Nanded": ["Nanded"]
        },

        "Manipur": {
            "Imphal East": ["Imphal"],
            "Imphal West": ["Imphal"],
            "Thoubal": ["Thoubal"],
            "Churachandpur": ["Churachandpur"]
        },

        "Meghalaya": {
            "East Khasi Hills": ["Shillong"],
            "West Garo Hills": ["Tura"],
            "Jaintia Hills": ["Jowai"]
        },

        "Mizoram": {
            "Aizawl": ["Aizawl"],
            "Lunglei": ["Lunglei"],
            "Champhai": ["Champhai"]
        },

        "Nagaland": {
            "Kohima": ["Kohima"],
            "Dimapur": ["Dimapur"],
            "Mokokchung": ["Mokokchung"]
        },

        "Odisha": {
            "Khordha": ["Bhubaneswar"],
            "Cuttack": ["Cuttack"],
            "Ganjam": ["Berhampur"],
            "Puri": ["Puri"],
            "Balasore": ["Balasore"],
            "Sambalpur": ["Sambalpur"],
            "Mayurbhanj": ["Baripada"]
        },

        "Puducherry": {
            "Puducherry": ["Puducherry"],
            "Karaikal": ["Karaikal"]
        },

        "Punjab": {
            "Amritsar": ["Amritsar"],
            "Ludhiana": ["Ludhiana"],
            "Jalandhar": ["Jalandhar"],
            "Patiala": ["Patiala"],
            "Bathinda": ["Bathinda"],
            "Mohali": ["Mohali"],
            "Pathankot": ["Pathankot"]
        },

        "Rajasthan": {
            "Jaipur": ["Jaipur"],
            "Jodhpur": ["Jodhpur"],
            "Udaipur": ["Udaipur"],
            "Kota": ["Kota"],
            "Ajmer": ["Ajmer"],
            "Bikaner": ["Bikaner"],
            "Alwar": ["Alwar"],
            "Bharatpur": ["Bharatpur"],
            "Sikar": ["Sikar"],
            "Jaisalmer": ["Jaisalmer"]
        },

        "Sikkim": {
            "East Sikkim": ["Gangtok"],
            "West Sikkim": ["Gyalshing"],
            "North Sikkim": ["Mangan"],
            "South Sikkim": ["Namchi"]
        },

        "Tamil Nadu": {
            "Chennai": ["Chennai"],
            "Coimbatore": ["Coimbatore"],
            "Madurai": ["Madurai"],
            "Salem": ["Salem"],
            "Tiruchirappalli": ["Tiruchirappalli"],
            "Tirunelveli": ["Tirunelveli"],
            "Erode": ["Erode"],
            "Vellore": ["Vellore"],
            "Thanjavur": ["Thanjavur"]
        },

        "Telangana": {
            "Hyderabad": ["Hyderabad"],
            "Rangareddy": ["Hyderabad"],
            "Medchal-Malkajgiri": ["Medchal"],
            "Warangal": ["Warangal"],
            "Nizamabad": ["Nizamabad"],
            "Karimnagar": ["Karimnagar"]
        },

        "Tripura": {
            "West Tripura": ["Agartala"],
            "South Tripura": ["Belonia"],
            "North Tripura": ["Dharmanagar"]
        },

        "Uttar Pradesh": {
            "Agra": ["Agra"],
            "Aligarh": ["Aligarh"],
            "Ayodhya": ["Ayodhya"],
            "Azamgarh": ["Azamgarh"],
            "Bareilly": ["Bareilly"],
            "Etawah": ["Etawah"],
            "Ghaziabad": ["Ghaziabad"],
            "Gorakhpur": ["Gorakhpur"],
            "Jhansi": ["Jhansi"],
            "Kanpur Nagar": ["Kanpur"],
            "Lucknow": ["Lucknow"],
            "Mathura": ["Mathura"],
            "Meerut": ["Meerut"],
            "Moradabad": ["Moradabad"],
            "Prayagraj": ["Prayagraj"],
            "Saharanpur": ["Saharanpur"],
            "Varanasi": ["Varanasi"],
            "Noida": ["Noida"]
        },

        "Uttarakhand": {
            "Dehradun": ["Dehradun"],
            "Haridwar": ["Haridwar"],
            "Nainital": ["Nainital"],
            "Almora": ["Almora"],
            "Chamoli": ["Gopeshwar"],
            "Pauri Garhwal": ["Pauri"],
            "Rudraprayag": ["Rudraprayag"],
            "Tehri Garhwal": ["New Tehri"],
            "Uttarkashi": ["Uttarkashi"],
            "Udham Singh Nagar": ["Rudrapur"]
        },

        "West Bengal": {
            "Kolkata": ["Kolkata"],
            "Darjeeling": [
                "Darjeeling",
                "Siliguri"
            ],
            "Howrah": ["Howrah"],
            "Hooghly": ["Chinsurah"],
            "Nadia": ["Krishnanagar"],
            "North 24 Parganas": ["Barasat"],
            "South 24 Parganas": ["Alipore"],
            "Purba Bardhaman": ["Bardhaman"]
        }
    };


    /* =====================================================
       STATE DROPDOWN
       ===================================================== */

    Object.keys(locationData)
        .sort()
        .forEach(stateName => {

            const option =
                document.createElement("option");

            option.value = stateName;
            option.textContent = stateName;

            state.appendChild(option);
        });


    /* =====================================================
       STATE → DISTRICT
       ===================================================== */

    state.addEventListener("change", () => {

        district.innerHTML =
            '<option value="">Select district</option>';

        city.innerHTML =
            '<option value="">Select district first</option>';

        district.disabled = true;
        city.disabled = true;

        if (!state.value) {
            return;
        }

        const districts =
            locationData[state.value];

        Object.keys(districts)
            .sort()
            .forEach(districtName => {

                const option =
                    document.createElement("option");

                option.value = districtName;
                option.textContent = districtName;

                district.appendChild(option);
            });

        district.disabled = false;

        clearError(state);
    });


    /* =====================================================
       DISTRICT → CITY
       ===================================================== */

    district.addEventListener("change", () => {

        city.innerHTML =
            '<option value="">Select city</option>';

        city.disabled = true;

        if (!state.value || !district.value) {
            return;
        }

        const cities =
            locationData[state.value][district.value];

        cities.forEach(cityName => {

            const option =
                document.createElement("option");

            option.value = cityName;
            option.textContent = cityName;

            city.appendChild(option);
        });

        city.disabled = false;

        clearError(district);
    });


    /* =====================================================
       LIVE DATE + CLOCK
       ===================================================== */

    function updateClock() {

        const now = new Date();

        if (currentDate) {

            currentDate.textContent =
                now.toLocaleDateString("en-IN", {
                    weekday: "short",
                    day: "numeric",
                    month: "short"
                });
        }

        if (liveClock) {

            liveClock.textContent =
                now.toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: true
                });
        }
    }

    updateClock();

    setInterval(updateClock, 1000);


    /* =====================================================
       INPUT CLEANING
       ===================================================== */

    phone.addEventListener("input", () => {

        phone.value =
            phone.value
                .replace(/\D/g, "")
                .slice(0, 10);
    });


    emergencyContact.addEventListener("input", () => {

        emergencyContact.value =
            emergencyContact.value
                .replace(/\D/g, "")
                .slice(0, 10);
    });


    age.addEventListener("input", () => {

        if (age.value !== "") {

            let value =
                Number(age.value);

            if (value < 1) {
                age.value = 1;
            }

            if (value > 120) {
                age.value = 120;
            }
        }
    });


    family.addEventListener("input", () => {

        if (family.value !== "") {

            let value =
                Number(family.value);

            if (value < 0) {
                family.value = 0;
            }
        }
    });


    /* =====================================================
       VALIDATION HELPERS
       ===================================================== */

    function showError(element, message) {

        const field =
            element.closest(".field");

        if (!field) return;

        const error =
            field.querySelector(".error");

        field.classList.add("invalid");

        if (error) {
            error.textContent = message;
        }
    }


    function clearError(element) {

        const field =
            element.closest(".field");

        if (!field) return;

        const error =
            field.querySelector(".error");

        field.classList.remove("invalid");

        if (error) {
            error.textContent = "";
        }
    }


    /* =====================================================
       NAME VALIDATION
       ===================================================== */

    function validateName() {

        const value =
            fullName.value.trim();

        if (!value) {

            showError(
                fullName,
                "Full name is required."
            );

            return false;
        }

        if (value.length < 2) {

            showError(
                fullName,
                "Name must contain at least 2 characters."
            );

            return false;
        }

        if (!/^[A-Za-z .'-]+$/.test(value)) {

            showError(
                fullName,
                "Name can contain letters, spaces, . ' and - only."
            );

            return false;
        }

        clearError(fullName);

        return true;
    }


    /* =====================================================
       AGE VALIDATION
       ===================================================== */

    function validateAge() {

        if (age.value === "") {

            showError(
                age,
                "Age is required."
            );

            return false;
        }

        const value =
            Number(age.value);

        if (!Number.isInteger(value)) {

            showError(
                age,
                "Enter a valid whole-number age."
            );

            return false;
        }

        if (value < 1 || value > 120) {

            showError(
                age,
                "Age must be between 1 and 120."
            );

            return false;
        }

        clearError(age);

        return true;
    }


    /* =====================================================
       PHONE VALIDATION
       ===================================================== */

    function validatePhone(
        element,
        label = "Phone number"
    ) {

        const value =
            element.value.trim();

        if (!value) {

            showError(
                element,
                `${label} is required.`
            );

            return false;
        }

        if (!/^[6-9]\d{9}$/.test(value)) {

            showError(
                element,
                "Enter a valid 10-digit Indian mobile number."
            );

            return false;
        }

        clearError(element);

        return true;
    }


    /* =====================================================
       EMAIL VALIDATION
       ===================================================== */

    function validateEmail() {

        const value =
            email.value.trim();

        if (!value) {

            showError(
                email,
                "Email is required."
            );

            return false;
        }

        const pattern =
            /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

        if (!pattern.test(value)) {

            showError(
                email,
                "Enter a valid email address."
            );

            return false;
        }

        clearError(email);

        return true;
    }


    /* =====================================================
       FAMILY VALIDATION
       ===================================================== */

    function validateFamily() {

        if (family.value === "") {

            showError(
                family,
                "Family member count is required."
            );

            return false;
        }

        const value =
            Number(family.value);

        if (
            !Number.isInteger(value) ||
            value < 0
        ) {

            showError(
                family,
                "Enter 0 or a positive whole number."
            );

            return false;
        }

        clearError(family);

        return true;
    }


    /* =====================================================
       SELECT VALIDATION
       ===================================================== */

    function validateSelect(
        element,
        message
    ) {

        if (!element.value) {

            showError(
                element,
                message
            );

            return false;
        }

        clearError(element);

        return true;
    }


    /* =====================================================
       COMPLETE FORM VALIDATION
       ===================================================== */

    function validateForm() {

        let valid = true;

        if (!validateName()) valid = false;

        if (!validateAge()) valid = false;

        if (!validateSelect(
            gender,
            "Please select a gender."
        )) valid = false;

        if (!validatePhone(phone)) {
            valid = false;
        }

        if (!validateEmail()) {
            valid = false;
        }

        if (!validateSelect(
            bloodGroup,
            "Please select a blood group."
        )) valid = false;

        if (!validateSelect(
            disaster,
            "Please select a disaster type."
        )) valid = false;

        if (!validateSelect(
            state,
            "Please select a state / UT."
        )) valid = false;

        if (!validateSelect(
            district,
            "Please select a district."
        )) valid = false;

        if (!validateSelect(
            city,
            "Please select a city."
        )) valid = false;

        if (!validateSelect(
            priority,
            "Please select a rescue priority."
        )) valid = false;

        if (!validateSelect(
            status,
            "Please select a rescue status."
        )) valid = false;

        if (!validateSelect(
            medical,
            "Please select a medical condition."
        )) valid = false;

        if (!validateFamily()) {
            valid = false;
        }

        if (!validatePhone(
            emergencyContact,
            "Emergency contact"
        )) {
            valid = false;
        }

        return valid;
    }


    /* =====================================================
       CREATE FORM DATA
       
       IMPORTANT:
       JavaScript sends this data to Django.
       Django saves it into SQLite.
       ===================================================== */

    function getFormData() {

        return {

            full_name: fullName.value.trim(),
            age: Number(age.value),
            gender: gender.value,
            phone_number: phone.value.trim(),
            email: email.value.trim(),
            blood_group: bloodGroup.value,
            disaster_type: disaster.value,
            state: state.value,
            district: district.value,
            city: city.value,
            rescue_priority: priority.value,
            rescue_status: status.value,
            medical_condition: medical.value,
            family_members: Number(family.value),
            emergency_contact: emergencyContact.value.trim()
        };
    }


    /* =====================================================
       CREATE RESULT DETAILS
       ===================================================== */

    function createResultDetails(record) {

        resultDetails.innerHTML = "";

        const details = [
            ["Name", record.full_name],
            ["Age", record.age],
            ["Gender", record.gender],
            ["Phone", record.phone_number],
            ["Email", record.email],
            ["Blood Group", record.blood_group],
            ["Disaster", record.disaster_type],
            ["State / UT", record.state],
            ["District", record.district],
            ["City", record.city],
            ["Priority", record.rescue_priority],
            ["Status", record.rescue_status],
            ["Medical Condition", record.medical_condition],
            ["Family Members", record.family_members],
            ["Emergency Contact", record.emergency_contact]
        ];

        details.forEach(([label, value]) => {
            const item = document.createElement("div");
            item.className = "detail-item";

            const small = document.createElement("small");
            small.textContent = label;

            const strong = document.createElement("strong");
            strong.textContent = value ?? "-";

            item.appendChild(small);
            item.appendChild(strong);
            resultDetails.appendChild(item);
        });
    }


    /* =====================================================
       DISPLAY RESULT
       ===================================================== */

    function displayResult(record) {

        resultId.textContent =
            record.rescue_id;

        priorityBadge.textContent =
            record.rescue_priority || "-";

        priorityBadge.className =
            "priority-badge " +
            String(record.rescue_priority || "")
                .toLowerCase();


        createResultDetails(record);


        resultEmpty.classList.add(
            "hidden"
        );

        resultCard.classList.remove(
            "hidden"
        );


        resultCard.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });
    }


    /* =====================================================
       SUBMIT FORM → DJANGO → SQLITE
       ===================================================== */

    form.addEventListener(
        "submit",
        async (event) => {

            event.preventDefault();


            /* -----------------------------
               Validate form
               ----------------------------- */

            if (!validateForm()) {

                showToast(
                    "Please correct the highlighted fields.",
                    true
                );


                const firstInvalid =
                    form.querySelector(".invalid");


                if (firstInvalid) {

                    firstInvalid.scrollIntoView({
                        behavior: "smooth",
                        block: "center"
                    });
                }

                return;
            }


            /* -----------------------------
               Disable button
               ----------------------------- */

            const generateButton =
                form.querySelector(
                    ".generate"
                );

            if (generateButton) {

                generateButton.disabled = true;

                generateButton.innerHTML =
                    '<i class="fa-solid fa-spinner fa-spin"></i> Saving...';
            }


            try {

                /* -------------------------
                   Get form data
                   ------------------------- */

                const data =
                    getFormData();


                /* -------------------------
                   Send to Django
                   ------------------------- */

                const response =
                    await fetch(
                        BACKEND_URL,
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json",

                                "X-CSRFToken":
                                    getCSRFToken()
                            },

                            credentials: "same-origin",

                            body:
                                JSON.stringify(data)
                        }
                    );


                /* -------------------------
                   Read Django response
                   ------------------------- */

                const result =
                    await response.json();


                /* -------------------------
                   Django error
                   ------------------------- */

                if (!response.ok) {

                    console.error(
                        "Django error:",
                        result
                    );


                    let message =
                        "Unable to save the rescue record.";

                    if (result.errors) {
                        const errors = Object.values(result.errors);
                        if (errors.length) {
                            message = errors.join(" ");
                        }
                    } else if (result.message) {
                        message = result.message;
                    }

                    showToast(message, true);

                    return;
                }


                /* -------------------------
                   Successful save
                   ------------------------- */

                /*
                 * Django should return:
                 *
                 * {
                 *   "success": true,
                 *   "rescue_id":
                 *       "FLD-KNP-20260809-0001",
                 *   "record": {...}
                 * }
                 */


                const savedRecord =
                    result.record || {

                        rescue_id:
                            result.rescue_id,

                        ...data
                    };


                displayResult(
                    savedRecord
                );


                showToast(
                    `DRID ${savedRecord.rescue_id} generated and saved successfully.`
                );


            } catch (error) {

                console.error(
                    "Connection error:",
                    error
                );


                showToast(
                    "Cannot connect to Django server. Please make sure the backend is running.",
                    true
                );


            } finally {

                if (generateButton) {

                    generateButton.disabled =
                        false;

                    generateButton.innerHTML =
                        '<i class="fa-solid fa-shield-heart"></i>' +
                        ' Generate DRID ' +
                        '<i class="fa-solid fa-arrow-right"></i>';
                }
            }
        }
    );


    /* =====================================================
       SEARCH RECORD FROM SQLITE
       
       IMPORTANT:
       This searches Django database.
       It does NOT search localStorage.
       ===================================================== */

    async function searchRecord() {

        const id =
            searchId.value
                .trim()
                .toUpperCase();


        searchMessage.textContent = "";


        if (!id) {

            searchMessage.textContent =
                "Please enter a Rescue ID.";

            searchMessage.style.color =
                "#D92D2D";

            return;
        }


        try {

            searchMessage.textContent =
                "Searching...";

            searchMessage.style.color =
                "";


            /*
             * Django endpoint:
             *
             * GET /api/rescue/?rescue_id=FLD-KNP-20260809-0001
             */

            const response =
                await fetch(
                    `/api/search/${encodeURIComponent(id)}/`,
                    {
                        method: "GET",
                        credentials: "same-origin"
                    }
                );


            const result =
                await response.json();


            if (!response.ok) {

                searchMessage.textContent =
                    result.message ||
                    "DRID not found.";

                searchMessage.style.color =
                    "#D92D2D";

                return;
            }


            const record =
                result.record || result;


            displayResult(record);


            searchMessage.textContent =
                "Rescue record found.";

            searchMessage.style.color =
                "#237A62";


            showToast(
                "Rescue record found successfully."
            );


        } catch (error) {

            console.error(
                "Search error:",
                error
            );


            searchMessage.textContent =
                "Unable to connect to Django server.";

            searchMessage.style.color =
                "#D92D2D";
        }
    }


    searchBtn.addEventListener(
        "click",
        searchRecord
    );


    searchId.addEventListener(
        "keydown",
        event => {

            if (event.key === "Enter") {

                event.preventDefault();

                searchRecord();
            }
        }
    );


    /* =====================================================
       COPY RESCUE ID
       ===================================================== */

    copyBtn.addEventListener(
        "click",
        async () => {

            const id =
                resultId.textContent.trim();


            if (
                !id ||
                id === "---"
            ) {

                showToast(
                    "No Rescue ID available.",
                    true
                );

                return;
            }


            try {

                await navigator.clipboard
                    .writeText(id);


                showToast(
                    "Rescue ID copied successfully."
                );


            } catch (error) {

                const textarea =
                    document.createElement(
                        "textarea"
                    );

                textarea.value =
                    id;

                document.body.appendChild(
                    textarea
                );

                textarea.select();

                document.execCommand(
                    "copy"
                );

                textarea.remove();


                showToast(
                    "Rescue ID copied successfully."
                );
            }
        }
    );


    /* =====================================================
       PRINT
       ===================================================== */

    printBtn.addEventListener(
        "click",
        () => {

            if (
                resultCard.classList.contains(
                    "hidden"
                )
            ) {

                showToast(
                    "Generate or search a Rescue ID first.",
                    true
                );

                return;
            }

            window.print();
        }
    );


    /* =====================================================
       DOWNLOAD PDF
       ===================================================== */

    downloadBtn.addEventListener(
        "click",
        () => {

            if (
                resultCard.classList.contains(
                    "hidden"
                )
            ) {

                showToast(
                    "Generate or search a Rescue ID first.",
                    true
                );

                return;
            }


            showToast(
                "Choose 'Save as PDF' in the print window."
            );


            setTimeout(() => {

                window.print();

            }, 500);
        }
    );


    /* =====================================================
       RESET FORM
       ===================================================== */

    resetBtn.addEventListener(
        "click",
        () => {

            form.reset();


            district.innerHTML =
                '<option value="">Select state first</option>';

            city.innerHTML =
                '<option value="">Select district first</option>';


            district.disabled = true;
            city.disabled = true;


            resultCard.classList.add(
                "hidden"
            );

            resultEmpty.classList.remove(
                "hidden"
            );


            form.querySelectorAll(
                ".field"
            ).forEach(field => {

                field.classList.remove(
                    "invalid"
                );


                const error =
                    field.querySelector(
                        ".error"
                    );


                if (error) {

                    error.textContent =
                        "";
                }
            });


            searchMessage.textContent =
                "";

            searchId.value =
                "";


            showToast(
                "Form has been reset."
            );
        }
    );


    /* =====================================================
       LIVE VALIDATION
       ===================================================== */

    fullName.addEventListener(
        "blur",
        validateName
    );

    age.addEventListener(
        "blur",
        validateAge
    );

    phone.addEventListener(
        "blur",
        () => validatePhone(phone)
    );

    emergencyContact.addEventListener(
        "blur",
        () =>
            validatePhone(
                emergencyContact,
                "Emergency contact"
            )
    );

    email.addEventListener(
        "blur",
        validateEmail
    );

    family.addEventListener(
        "blur",
        validateFamily
    );


    [
        gender,
        bloodGroup,
        disaster,
        state,
        district,
        city,
        priority,
        status,
        medical

    ].forEach(element => {

        element.addEventListener(
            "change",
            () => {

                if (element.value) {

                    clearError(element);
                }
            }
        );
    });


    /* =====================================================
       THEME TOGGLE
       ===================================================== */

    if (themeToggle) {

        themeToggle.addEventListener(
            "click",
            () => {

                document.body.classList.toggle(
                    "dark-mode"
                );


                const icon =
                    themeToggle.querySelector(
                        "i"
                    );


                if (
                    document.body.classList.contains(
                        "dark-mode"
                    )
                ) {

                    icon.className =
                        "fa-solid fa-sun";


                    localStorage.setItem(
                        "umeedTheme",
                        "dark"
                    );

                } else {

                    icon.className =
                        "fa-solid fa-moon";


                    localStorage.setItem(
                        "umeedTheme",
                        "light"
                    );
                }
            }
        );


        const savedTheme =
            localStorage.getItem(
                "umeedTheme"
            );


        if (savedTheme === "dark") {

            document.body.classList.add(
                "dark-mode"
            );


            const icon =
                themeToggle.querySelector(
                    "i"
                );


            if (icon) {

                icon.className =
                    "fa-solid fa-sun";
            }
        }
    }


    /* =====================================================
       CSRF TOKEN
       
       Needed by Django for POST requests.
       ===================================================== */

    function getCSRFToken() {

        const name =
            "csrftoken=";

        const cookies =
            document.cookie.split(";");


        for (
            let cookie of cookies
        ) {

            cookie =
                cookie.trim();


            if (
                cookie.startsWith(name)
            ) {

                return decodeURIComponent(
                    cookie.substring(
                        name.length
                    )
                );
            }
        }


        return "";
    }


    /* =====================================================
       TOAST
       ===================================================== */

    function showToast(
        message,
        isError = false
    ) {

        if (!toast) return;


        toast.textContent =
            message;


        toast.style.background =
            isError
                ? "#D92D2D"
                : "#157356";


        toast.classList.add(
            "show"
        );


        setTimeout(() => {

            toast.classList.remove(
                "show"
            );

        }, 3500);
    }

});