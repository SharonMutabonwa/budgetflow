function validatePassword(password){

    return password.length >= 6;

}


function passwordsMatch(password, confirm){

    return password === confirm;

}