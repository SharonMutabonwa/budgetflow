const Auth = {


    register(user) {

        Storage.save(
            "user",
            user
        );

    },


    login(email, password) {

        const user = Storage.get("user");


        if(!user) {

            return false;

        }


        if(
            user.email === email &&
            user.password === password
        ){

            Storage.save(
                "session",
                {
                    loggedIn:true,
                    email:user.email
                }
            );


            return true;
        }


        return false;

    },


    logout(){

        Storage.remove("session");

    },


    isAuthenticated(){

        return Storage.get("session");

    }

};