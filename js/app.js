const form =
document.getElementById("loginForm");


form.addEventListener(
"submit",
(event)=>{


event.preventDefault();


const email =
document.getElementById("email").value;


const password =
document.getElementById("password").value;



const success =
Auth.login(
email,
password
);



if(success){

    window.location.href =
    "dashboard.html";

}

else{

    alert(
    "Invalid email or password"
    );

}


});