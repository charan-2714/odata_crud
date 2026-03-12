sap.ui.define([], function () {
    "use strict";

    return {

        stockState: function (value) {
            console.log(this);
            value = Number(value);

            if (value <= 10) {
                this.addStyleClass("boldTxt");
                return "Error";
            } else if (value <= 49) {
                this.addStyleClass("mediumTxt");
                return "Warning";
            } else {
                this.removeStyleClass("boldTxt");
                return "Success";
            }
        },
    };
});