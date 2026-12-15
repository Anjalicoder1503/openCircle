import { useState } from "react";
import { Card, Button, Modal, Form, Alert } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

import { api } from "../../services/api";


const CreateCommunityCard = () => {

  const navigate = useNavigate();


  const [show,setShow] = useState(false);

  const [loading,setLoading] = useState(false);

  const [error,setError] = useState("");


  const [form,setForm] = useState({

    name:"",

    description:"",

    type:"public",

  });



  const [icon,setIcon] = useState(null);

  const [banner,setBanner] = useState(null);



  const handleChange = (e)=>{

    setForm({

      ...form,

      [e.target.name]:e.target.value

    });

  };




  const handleImageChange = (e,setFile)=>{


    const file = e.target.files[0];


    if(!file){
      return;
    }


    if(!file.type.startsWith("image/")){

      setError(
        "Only image files are allowed"
      );

      return;

    }


    if(file.size > 5 * 1024 * 1024){

      setError(
        "Image size should be less than 5MB"
      );

      return;

    }


    setError("");

    setFile(file);

  };




  const handleCreate = async()=>{


    setError("");



    const communityName = form.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g,"");



    if(!communityName){

      setError(
        "Community name is required"
      );

      return;

    }




    try{


      setLoading(true);



      const data = new FormData();



      data.append(
        "name",
        communityName
      );


      data.append(
        "description",
        form.description
      );


      data.append(
        "type",
        form.type
      );



      if(icon){

        data.append(
          "icon",
          icon
        );

      }



      if(banner){

        data.append(
          "banner",
          banner
        );

      }





      const response =
        await api.createCommunity(data);




      setShow(false);



      setForm({

        name:"",

        description:"",

        type:"public",

      });



      setIcon(null);

      setBanner(null);



      navigate(
        `/community/${response.community.name}`
      );



    }
    catch(err){

      setError(
        err.message
      );

    }
    finally{

      setLoading(false);

    }


  };





  return (

    <>


      <Card className="shadow-sm border-0 mb-3">

        <Card.Body className="text-center">


          <h5 className="fw-bold">
            Create Community
          </h5>


          <p className="text-muted small">
            Build your own Reddit style community
          </p>



          <Button
            className="w-100"
            onClick={()=>setShow(true)}
          >

            + Create Community

          </Button>


        </Card.Body>

      </Card>





      <Modal
        show={show}
        onHide={()=>setShow(false)}
        centered
      >


        <Modal.Header closeButton>

          <Modal.Title>
            Create Community
          </Modal.Title>

        </Modal.Header>




        <Modal.Body>


          {
            error &&
            <Alert variant="danger">
              {error}
            </Alert>
          }





          <Form>



            <Form.Group className="mb-3">


              <Form.Label>
                Community Name
              </Form.Label>


              <Form.Control

                name="name"

                placeholder="technology"

                value={form.name}

                onChange={handleChange}

              />


              <Form.Text>
                Only letters and numbers allowed
              </Form.Text>


            </Form.Group>





            <Form.Group className="mb-3">


              <Form.Label>
                Description
              </Form.Label>


              <Form.Control

                as="textarea"

                rows={3}

                name="description"

                placeholder="Community about..."

                value={form.description}

                onChange={handleChange}

              />


            </Form.Group>






            <Form.Group className="mb-3">


              <Form.Label>
                Community Icon
              </Form.Label>


              <Form.Control

                type="file"

                accept="image/*"

                onChange={(e)=>
                  handleImageChange(
                    e,
                    setIcon
                  )
                }

              />


            </Form.Group>






            <Form.Group className="mb-3">


              <Form.Label>
                Community Banner
              </Form.Label>


              <Form.Control

                type="file"

                accept="image/*"

                onChange={(e)=>
                  handleImageChange(
                    e,
                    setBanner
                  )
                }

              />


            </Form.Group>






            <Form.Group>


              <Form.Label>
                Community Type
              </Form.Label>


              <Form.Select

                name="type"

                value={form.type}

                onChange={handleChange}

              >

                <option value="public">
                  Public
                </option>


                <option value="private">
                  Private
                </option>


              </Form.Select>


            </Form.Group>



          </Form>


        </Modal.Body>






        <Modal.Footer>


          <Button

            variant="secondary"

            onClick={()=>setShow(false)}

          >

            Cancel

          </Button>




          <Button

            disabled={loading}

            onClick={handleCreate}

          >

            {
              loading
              ?
              "Creating..."
              :
              "Create Community"
            }


          </Button>



        </Modal.Footer>


      </Modal>


    </>

  );

};


export default CreateCommunityCard;