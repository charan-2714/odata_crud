sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "../model/formatter",
    "sap/ui/core/Fragment",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], (Controller, formatter, Fragment, MessageBox, MessageToast) => {
    "use strict";

    return Controller.extend("odatacrud.controller.Main", {
        formatter: formatter,


        onInit() {
        },


        _openDialog: async function () {

            if (!this._oDialog) {

                this._oDialog = await Fragment.load({
                    id: this.getView().getId(),
                    name: "odatacrud.fragments.Dialog",
                    controller: this
                });

                this.getView().addDependent(this._oDialog);
            }

            this._oDialog.open();
        },

        onCreate: async function () {

            this._mode = "CREATE";
            await this._openDialog();
            this.byId("inpName").setValue("");
            this.byId("inpPrice").setValue("");
            this.byId("inpStock").setValue("");
        },


        onEdit: async function () {

            let item = this.byId("idProduct").getSelectedItem();

            if (!item) {
                MessageBox.warning("Select a product");
                return;
            }

            this._mode = "EDIT";
            this._selectedContext = item.getBindingContext();

            let data = this._selectedContext.getObject();

            await this._openDialog();

            this.byId("inpName").setValue(data.ProductName);
            this.byId("inpPrice").setValue(data.UnitPrice);
            this.byId("inpStock").setValue(data.UnitsInStock);
        },


        onDelete: function () {

            let oModel = this.getView().getModel();
            oModel.setUseBatch(false);

            let table = this.byId("idProduct");
            let item = table.getSelectedItem();

            if (!item) {
                MessageBox.warning("Select a product");
                return;
            }

            let context = item.getBindingContext();

            let path = context.getPath();

            MessageBox.confirm("Delete Product?", {
                onClose: (action) => {

                    if (action === "OK") {

                        oModel.remove(path, {
                            success: () =>
                                MessageToast.show("Deleted (Simulated)"),

                            error: () =>
                                MessageToast.show(
                                    "Northwind service does not allow delete"
                                )
                        });
                    }
                }
            });
        },


        onDialogSave: function () {

            let oModel = this.getView().getModel();
            oModel.setUseBatch(false);
            let name = this.byId("inpName").getValue();
            let price = Number(this.byId("inpPrice").getValue());
            let stock = Number(this.byId("inpStock").getValue());

            if (!name || stock <= 0) {
                MessageBox.error("Enter valid data");
                return;
            }

            if (this._mode === "CREATE") {

                oModel.create("/Products", {
                    ProductName: name,
                    UnitPrice: price,
                    UnitsInStock: stock
                });

                MessageToast.show("Created");
            }

            if (this._mode === "EDIT") {

                oModel.setProperty(
                    this._selectedContext.getPath() + "/ProductName", name);

                oModel.setProperty(
                    this._selectedContext.getPath() + "/UnitPrice", price);

                oModel.setProperty(
                    this._selectedContext.getPath() + "/UnitsInStock", stock);

                MessageToast.show("Updated");
            }

            this._oDialog.close();
        },


        onSave: function () {

            this.getView().getModel().submitChanges({
                success: () => MessageToast.show("Changes Saved"),
                error: () => MessageBox.error("Save failed")
            });
        },


        onStockChange: function (oEvent) {

            let input = oEvent.getSource();
            let value = Number(input.getValue());

            if (value <= 0) {
                input.setValueState("Error");
                input.setValueStateText(
                    "Units In Stock must be greater than 0"
                );
            } else {
                input.setValueState("None");
            }
        },


        onDialogCancel: function () {
            this._oDialog.close();
        },

    });
});



// if (this._mode === "EDIT") {

//     oModel.update(this._selectedContext.getPath(), {
//         ProductName: name,
//         UnitPrice: price,
//         UnitsInStock: stock
//     });

//     MessageToast.show("Updated");
// }